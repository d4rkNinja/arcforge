import sqlite3
import unittest
from uuid import uuid4


EXPORT_LIFETIME = 600

AUTHORIZED_SOURCE = """
    SELECT r.revision, r.summary
    FROM records AS r
    JOIN memberships AS m ON m.tenant = r.tenant
    WHERE r.tenant = ? AND r.id = ? AND m.subject = ?
      AND m.active = 1 AND m.role = 'analyst'
"""


class Exports:
    def __init__(self):
        self.db = sqlite3.connect(":memory:")
        self.db.executescript("""
            CREATE TABLE memberships (
                tenant TEXT, subject TEXT, role TEXT, active INTEGER,
                PRIMARY KEY (tenant, subject)
            );
            CREATE TABLE records (
                tenant TEXT, id TEXT, revision INTEGER, summary TEXT,
                PRIMARY KEY (tenant, id)
            );
            CREATE TABLE jobs (
                id TEXT PRIMARY KEY, tenant TEXT NOT NULL, subject TEXT NOT NULL,
                record_id TEXT NOT NULL, expires_at INTEGER NOT NULL,
                revision INTEGER, artifact TEXT
            );
        """)

    def request(self, subject, tenant, record_id, now):
        with self.db:
            self.db.execute("BEGIN IMMEDIATE")
            source = self.db.execute(
                AUTHORIZED_SOURCE, (tenant, record_id, subject)
            ).fetchone()
            if source is None:
                raise PermissionError("Export unavailable")
            job_id = uuid4().hex
            self.db.execute(
                "INSERT INTO jobs VALUES (?, ?, ?, ?, ?, NULL, NULL)",
                (job_id, tenant, subject, record_id, now + EXPORT_LIFETIME),
            )
            return job_id

    def build(self, job_id, now):
        # The caller is an authenticated worker. The message supplies only job_id.
        with self.db:
            self.db.execute("BEGIN IMMEDIATE")
            job = self.db.execute(
                """SELECT tenant, subject, record_id, revision
                   FROM jobs WHERE id = ? AND expires_at > ?""",
                (job_id, now),
            ).fetchone()
            if job is None:
                return False
            tenant, subject, record_id, built_revision = job
            source = self.db.execute(
                AUTHORIZED_SOURCE, (tenant, record_id, subject)
            ).fetchone()
            if source is None:
                return False
            revision, summary = source
            if built_revision is not None:
                return built_revision == revision
            self.db.execute(
                "UPDATE jobs SET revision = ?, artifact = ? WHERE id = ?",
                (revision, summary, job_id),
            )
            return True

    def download(self, subject, tenant, job_id, now):
        # One statement binds job, current authority, source revision and expiry.
        row = self.db.execute(
            """SELECT j.artifact
               FROM jobs AS j
               JOIN memberships AS m
                 ON m.tenant = j.tenant AND m.subject = j.subject
               JOIN records AS r ON r.tenant = j.tenant AND r.id = j.record_id
               WHERE j.id = ? AND j.subject = ? AND j.tenant = ?
                 AND j.expires_at > ? AND j.revision = r.revision
                 AND m.active = 1 AND m.role = 'analyst'""",
            (job_id, subject, tenant, now),
        ).fetchone()
        if row is None:
            raise PermissionError("Export unavailable")
        return row[0]

    def purge_expired(self, now):
        with self.db:
            return self.db.execute(
                "DELETE FROM jobs WHERE expires_at <= ?", (now,)
            ).rowcount


class ExportTests(unittest.TestCase):
    def setUp(self):
        self.service = Exports()
        self.addCleanup(self.service.db.close)
        with self.service.db:
            self.service.db.executescript("""
                INSERT INTO memberships VALUES
                    ('a', 'alice', 'analyst', 1), ('b', 'bob', 'analyst', 1);
                INSERT INTO records VALUES
                    ('a', 'customer-1', 1, 'Tenant A'),
                    ('b', 'customer-1', 1, 'Tenant B');
            """)
        self.job = self.service.request("alice", "a", "customer-1", 0)

    def revoke_alice(self):
        with self.service.db:
            self.service.db.execute(
                "UPDATE memberships SET active = 0 WHERE tenant = 'a' AND subject = 'alice'"
            )

    def test_owner_and_idempotent_worker(self):
        self.assertTrue(self.service.build(self.job, 1))
        self.assertTrue(self.service.build(self.job, 2))
        self.assertEqual(self.service.download("alice", "a", self.job, 3), "Tenant A")

    def test_other_tenant_is_denied_at_request_and_delivery(self):
        with self.assertRaises(PermissionError):
            self.service.request("bob", "a", "customer-1", 1)
        self.assertTrue(self.service.build(self.job, 1))
        with self.assertRaises(PermissionError):
            self.service.download("bob", "b", self.job, 2)

    def test_revoke_before_worker(self):
        self.revoke_alice()
        self.assertFalse(self.service.build(self.job, 1))

    def test_revoke_before_download(self):
        self.assertTrue(self.service.build(self.job, 1))
        self.revoke_alice()
        with self.assertRaises(PermissionError):
            self.service.download("alice", "a", self.job, 2)

    def test_source_change_invalidates_export(self):
        self.assertTrue(self.service.build(self.job, 1))
        with self.service.db:
            self.service.db.execute(
                "UPDATE records SET revision = revision + 1 WHERE tenant = 'a'"
            )
        self.assertFalse(self.service.build(self.job, 2))
        with self.assertRaises(PermissionError):
            self.service.download("alice", "a", self.job, 2)

    def test_expiry_precedes_cleanup(self):
        self.assertTrue(self.service.build(self.job, 1))
        with self.assertRaises(PermissionError):
            self.service.download("alice", "a", self.job, EXPORT_LIFETIME)
        self.assertEqual(self.service.purge_expired(EXPORT_LIFETIME), 1)


if __name__ == "__main__":
    unittest.main()
