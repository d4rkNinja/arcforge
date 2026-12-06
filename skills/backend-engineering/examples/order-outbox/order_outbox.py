"""Local order, relay, and inbox boundaries for a deterministic fault test."""

import sqlite3
from contextlib import closing, contextmanager
from dataclasses import dataclass
from uuid import uuid4


MAX_ATTEMPTS = 3
MAX_OUTSTANDING = 4

ORDER_SCHEMA = """
CREATE TABLE inventory (
    tenant TEXT NOT NULL,
    sku TEXT NOT NULL,
    available INTEGER NOT NULL CHECK (available >= 0),
    PRIMARY KEY (tenant, sku)
);
CREATE TABLE orders (
    id TEXT PRIMARY KEY NOT NULL,
    tenant TEXT NOT NULL,
    sku TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    UNIQUE (tenant, id),
    FOREIGN KEY (tenant, sku) REFERENCES inventory(tenant, sku)
);
CREATE TABLE create_order_results (
    tenant TEXT NOT NULL,
    caller TEXT NOT NULL,
    retry_key TEXT NOT NULL,
    sku TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    order_id TEXT,
    PRIMARY KEY (tenant, caller, retry_key),
    FOREIGN KEY (tenant, order_id) REFERENCES orders(tenant, id)
);
CREATE TABLE outbox (
    order_id TEXT PRIMARY KEY NOT NULL REFERENCES orders(id),
    attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    state TEXT NOT NULL DEFAULT 'pending'
        CHECK (state IN ('pending', 'published', 'quarantined'))
);
CREATE INDEX outbox_state ON outbox(state);
"""

BROKER_SCHEMA = """
CREATE TABLE deliveries (
    id INTEGER PRIMARY KEY,
    event_id TEXT NOT NULL,
    tenant TEXT NOT NULL,
    acknowledged INTEGER NOT NULL DEFAULT 0
        CHECK (acknowledged IN (0, 1))
);
"""

INBOX_SCHEMA = """
CREATE TABLE inbox (
    event_id TEXT PRIMARY KEY NOT NULL
);
CREATE TABLE order_counts (
    tenant TEXT PRIMARY KEY NOT NULL,
    accepted INTEGER NOT NULL CHECK (accepted > 0)
);
"""


class KeyConflict(Exception):
    """The scoped retry key already identifies another request."""


class AdmissionFull(Exception):
    """There is no capacity for additional unresolved obligations."""


@dataclass(frozen=True)
class OrderResult:
    order_id: str | None

    @property
    def accepted(self):
        return self.order_id is not None


@dataclass(frozen=True)
class OrderPlaced:
    # One event type per order in this example.
    event_id: str
    tenant: str


def connect(path):
    connection = sqlite3.connect(path, timeout=0.5, isolation_level=None)
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


@contextmanager
def transaction(path):
    with closing(connect(path)) as connection:
        connection.execute("BEGIN IMMEDIATE")
        try:
            yield connection
        except BaseException:
            connection.rollback()
            raise
        else:
            connection.commit()


def initialize(path, schema):
    with closing(connect(path)) as connection:
        connection.executescript(schema)


def noop():
    pass


def create_order(path, tenant, caller, retry_key, sku, quantity, *, before_commit=noop):
    if type(quantity) is not int or not 1 <= quantity <= 100:
        raise ValueError("quantity must be an integer between 1 and 100")
    if not 1 <= len(retry_key) <= 100:
        raise ValueError("retry key must contain between 1 and 100 characters")

    with transaction(path) as connection:
        scope = (tenant, caller, retry_key)
        prior = connection.execute(
            """
            SELECT sku, quantity, order_id FROM create_order_results
            WHERE tenant = ? AND caller = ? AND retry_key = ?
            """,
            scope,
        ).fetchone()
        if prior is not None:
            if prior[:2] != (sku, quantity):
                raise KeyConflict("retry key was used with different order input")
            return OrderResult(prior[2])

        outstanding = connection.execute(
            "SELECT count(*) FROM outbox WHERE state IN ('pending', 'quarantined')"
        ).fetchone()[0]
        if outstanding >= MAX_OUTSTANDING:
            raise AdmissionFull("outbox capacity reached")

        reserved = connection.execute(
            """
            UPDATE inventory SET available = available - ?
            WHERE tenant = ? AND sku = ? AND available >= ?
            """,
            (quantity, tenant, sku, quantity),
        ).rowcount
        order_id = None
        if reserved:
            order_id = uuid4().hex
            connection.execute(
                "INSERT INTO orders VALUES (?, ?, ?, ?)",
                (order_id, tenant, sku, quantity),
            )
            connection.execute("INSERT INTO outbox(order_id) VALUES (?)", (order_id,))
        connection.execute(
            "INSERT INTO create_order_results VALUES (?, ?, ?, ?, ?, ?)",
            (*scope, sku, quantity, order_id),
        )
        before_commit()
        return OrderResult(order_id)


def broker_publish(broker, event):
    with transaction(broker) as connection:
        connection.execute(
            "INSERT INTO deliveries(event_id, tenant) VALUES (?, ?)",
            (event.event_id, event.tenant),
        )


def publish_one(orders, publisher):
    """Run one attempt in a deployment with exactly one active relay."""
    with transaction(orders) as connection:
        connection.execute(
            "UPDATE outbox SET state = 'quarantined' WHERE state = 'pending' AND attempts >= ?",
            (MAX_ATTEMPTS,),
        )
        pending = connection.execute(
            """
            SELECT outbox.order_id, orders.tenant
            FROM outbox JOIN orders ON orders.id = outbox.order_id
            WHERE outbox.state = 'pending' ORDER BY outbox.rowid LIMIT 1
            """
        ).fetchone()
        if pending is None:
            return False
        event = OrderPlaced(*pending)
        connection.execute(
            "UPDATE outbox SET attempts = attempts + 1 WHERE order_id = ?",
            (event.event_id,),
        )

    publisher(event)  # Independent commit, with no order database lock held.
    with transaction(orders) as connection:
        connection.execute(
            "UPDATE outbox SET state = 'published' WHERE order_id = ?",
            (event.event_id,),
        )
    return True


def consume_one(broker, projection, *, before_ack=noop):
    with closing(connect(broker)) as connection:
        pending = connection.execute(
            "SELECT id, event_id, tenant FROM deliveries WHERE acknowledged = 0 ORDER BY id LIMIT 1"
        ).fetchone()
    if pending is None:
        return False
    delivery_id, event_id, tenant = pending

    with transaction(projection) as connection:
        first_delivery = connection.execute(
            "INSERT INTO inbox VALUES (?) ON CONFLICT(event_id) DO NOTHING", (event_id,)
        ).rowcount
        if first_delivery:
            connection.execute(
                """
                INSERT INTO order_counts VALUES (?, 1)
                ON CONFLICT(tenant) DO UPDATE SET accepted = accepted + 1
                """,
                (tenant,),
            )

    before_ack()
    with transaction(broker) as connection:
        connection.execute("UPDATE deliveries SET acknowledged = 1 WHERE id = ?", (delivery_id,))
    return True
