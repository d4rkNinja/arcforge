from contextlib import closing
from pathlib import Path
import sqlite3
import subprocess
import sys
import tempfile
import unittest

from migration import (
    apply_batch,
    expand,
    mismatch_count,
    read_batch,
    read_compatible,
    read_cursor,
    write_compatible,
)


class MigrationTest(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.database = Path(directory.name) / "contacts.sqlite"
        self.connection = sqlite3.connect(self.database)
        self.addCleanup(self.connection.close)
        with self.connection:
            self.connection.execute(
                "CREATE TABLE contact (id INTEGER PRIMARY KEY, display_name TEXT NOT NULL)"
            )
            self.connection.execute(
                "INSERT INTO contact (id, display_name) VALUES (2, 'Ada'), (4, 'Lin')"
            )
        expand(self.connection)

    def test_old_and_new_paths_can_coexist(self):
        self.assertEqual(read_compatible(self.connection, 2), "Ada")
        self.assertEqual(mismatch_count(self.connection), 2)

        with closing(sqlite3.connect(self.database)) as old:
            with old:
                old.execute("UPDATE contact SET display_name = 'Adam' WHERE id = 2")
            self.assertEqual(read_compatible(self.connection, 2), "Adam")

            write_compatible(self.connection, 4, "Lina")
            legacy_name = old.execute(
                "SELECT display_name FROM contact WHERE id = 4"
            ).fetchone()[0]
            self.assertEqual(legacy_name, "Lina")
        self.assertEqual(mismatch_count(self.connection), 0)

    def test_interrupted_batch_can_resume_after_reopen(self):
        worker = """
import os
import sqlite3
import sys
from migration import apply_batch, read_batch

connection = sqlite3.connect(sys.argv[1])
candidate = read_batch(connection, limit=1)
apply_batch(connection, candidate, before_checkpoint=lambda: os._exit(70))
"""
        result = subprocess.run(
            [sys.executable, "-B", "-c", worker, str(self.database)],
            cwd=Path(__file__).resolve().parent,
            check=False,
            capture_output=True,
            text=True,
            timeout=10,
        )
        self.assertEqual(result.returncode, 70, result.stderr)

        with closing(sqlite3.connect(self.database)) as restarted:
            self.assertEqual(mismatch_count(restarted), 2)
            self.assertEqual(read_cursor(restarted), 0)
            self.assertTrue(apply_batch(restarted, read_batch(restarted, limit=1)))
            self.assertEqual(read_cursor(restarted), 2)
            self.assertTrue(apply_batch(restarted, read_batch(restarted, limit=1)))
            self.assertEqual(read_cursor(restarted), 4)
            self.assertFalse(apply_batch(restarted, read_batch(restarted, limit=1)))
            self.assertEqual(mismatch_count(restarted), 0)

    def test_stale_snapshot_loses_and_old_insert_behind_cursor_stays_compatible(self):
        candidate = read_batch(self.connection, limit=2)
        with closing(sqlite3.connect(self.database)) as old:
            with old:
                old.execute("UPDATE contact SET display_name = 'Ada II' WHERE id = 2")
            self.assertTrue(apply_batch(self.connection, candidate))
            self.assertFalse(apply_batch(self.connection, candidate))
            with old:
                old.execute("INSERT INTO contact (id, display_name) VALUES (1, 'Jo')")

        self.assertEqual(read_cursor(self.connection), 4)
        self.assertEqual(read_compatible(self.connection, 2), "Ada II")
        self.assertEqual(read_compatible(self.connection, 1), "Jo")
        self.assertEqual(mismatch_count(self.connection), 0)

    def test_semantic_mismatch_blocks_cutover_even_at_equal_counts(self):
        self.assertTrue(apply_batch(self.connection, read_batch(self.connection, limit=2)))
        self.assertEqual(mismatch_count(self.connection), 0)
        with self.connection:
            self.connection.execute(
                "UPDATE contact SET preferred_name = 'incorrect' WHERE id = 2"
            )
        legacy, candidate = self.connection.execute(
            "SELECT count(display_name), count(preferred_name) FROM contact"
        ).fetchone()
        self.assertEqual(legacy, candidate)
        self.assertEqual(mismatch_count(self.connection), 1)


if __name__ == "__main__":
    unittest.main()

