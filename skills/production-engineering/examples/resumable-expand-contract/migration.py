"""Exercise a same-database authority bridge and checkpointed backfill."""

from collections.abc import Callable
from dataclasses import dataclass
import sqlite3


@dataclass(frozen=True)
class Batch:
    after_id: int
    rows: tuple[tuple[int, str, int], ...]


def expand(connection: sqlite3.Connection) -> None:
    with connection:
        connection.execute("BEGIN IMMEDIATE")
        connection.execute("ALTER TABLE contact ADD COLUMN preferred_name TEXT")
        connection.execute(
            "ALTER TABLE contact ADD COLUMN source_version INTEGER NOT NULL DEFAULT 0"
        )
        connection.execute(
            """
            CREATE TABLE name_migration (
                singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
                last_id INTEGER NOT NULL
            )
            """
        )
        connection.execute("INSERT INTO name_migration VALUES (1, 0)")
        connection.execute(
            """
            CREATE TRIGGER mirror_contact_insert
            AFTER INSERT ON contact
            BEGIN
                UPDATE contact SET preferred_name = NEW.display_name
                WHERE id = NEW.id;
            END
            """
        )
        connection.execute(
            """
            CREATE TRIGGER mirror_contact_update
            AFTER UPDATE OF display_name ON contact
            WHEN OLD.display_name IS NOT NEW.display_name
            BEGIN
                UPDATE contact
                SET preferred_name = NEW.display_name,
                    source_version = OLD.source_version + 1
                WHERE id = NEW.id;
            END
            """
        )


def read_compatible(connection: sqlite3.Connection, contact_id: int) -> str:
    row = connection.execute(
        "SELECT COALESCE(preferred_name, display_name) FROM contact WHERE id = ?",
        (contact_id,),
    ).fetchone()
    if row is None:
        raise KeyError(contact_id)
    return row[0]


def write_compatible(
    connection: sqlite3.Connection, contact_id: int, preferred_name: str
) -> None:
    with connection:
        updated = connection.execute(
            "UPDATE contact SET display_name = ? WHERE id = ?",
            (preferred_name, contact_id),
        )
        if updated.rowcount != 1:
            raise KeyError(contact_id)


def read_cursor(connection: sqlite3.Connection) -> int:
    return connection.execute(
        "SELECT last_id FROM name_migration WHERE singleton = 1"
    ).fetchone()[0]


def read_batch(connection: sqlite3.Connection, limit: int) -> Batch:
    if not 1 <= limit <= 1000:
        raise ValueError("batch limit must be between 1 and 1000")
    after_id = read_cursor(connection)
    rows = connection.execute(
        """
        SELECT id, display_name, source_version FROM contact
        WHERE id > ? ORDER BY id LIMIT ?
        """,
        (after_id, limit),
    ).fetchall()
    return Batch(after_id, tuple(rows))


def apply_batch(
    connection: sqlite3.Connection,
    batch: Batch,
    *,
    before_checkpoint: Callable[[], None] | None = None,
) -> bool:
    if not batch.rows:
        return False

    with connection:
        connection.execute("BEGIN IMMEDIATE")
        if read_cursor(connection) != batch.after_id:
            return False

        connection.executemany(
            """
            UPDATE contact SET preferred_name = ?
            WHERE id = ? AND source_version = ? AND preferred_name IS NULL
            """,
            ((name, contact_id, version) for contact_id, name, version in batch.rows),
        )
        if before_checkpoint is not None:
            before_checkpoint()

        connection.execute(
            "UPDATE name_migration SET last_id = ? WHERE singleton = 1",
            (batch.rows[-1][0],),
        )
    return True


def mismatch_count(connection: sqlite3.Connection) -> int:
    return connection.execute(
        "SELECT count(*) FROM contact WHERE preferred_name IS NOT display_name"
    ).fetchone()[0]

