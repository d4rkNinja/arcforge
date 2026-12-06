import sqlite3
import unittest
from dataclasses import dataclass


MAX_CANDIDATES = 24
MAX_DOCUMENTS = 6
MAX_DOCUMENT_CHARS = 1000
MAX_ANSWER_CHARS = 4000

READ_AUTHORIZED = """
    SELECT d.text
    FROM documents AS d
    JOIN grants AS g ON g.tenant = d.tenant AND g.document_id = d.id
    WHERE d.tenant = ? AND d.id = ? AND d.revision = ?
      AND g.subject = ? AND d.deleted = 0
      AND length(d.text) <= ?
"""


@dataclass(frozen=True)
class Reference:
    tenant: str
    document_id: str
    revision: int


@dataclass(frozen=True)
class Context:
    tenant: str
    subject: str
    passages: tuple[tuple[Reference, str], ...]


class ContextService:
    def __init__(self):
        self.db = sqlite3.connect(":memory:")
        self.db.executescript("""
            CREATE TABLE documents (
                tenant TEXT, id TEXT, revision INTEGER, text TEXT, deleted INTEGER,
                PRIMARY KEY (tenant, id)
            );
            CREATE TABLE grants (
                tenant TEXT, document_id TEXT, subject TEXT,
                PRIMARY KEY (tenant, document_id, subject)
            );
        """)

    def read_authorized(self, tenant, subject, reference):
        if reference.tenant != tenant:
            return None
        try:
            row = self.db.execute(
                READ_AUTHORIZED,
                (tenant, reference.document_id, reference.revision,
                 subject, MAX_DOCUMENT_CHARS),
            ).fetchone()
        except sqlite3.Error as error:
            raise PermissionError("Source authorization unavailable") from error
        return None if row is None else row[0]

    def build(self, tenant, subject, candidates):
        passages = []
        for reference in dict.fromkeys(candidates[:MAX_CANDIDATES]):
            text = self.read_authorized(tenant, subject, reference)
            if text is not None:
                passages.append((reference, text))
                if len(passages) == MAX_DOCUMENTS:
                    break
        return Context(tenant, subject, tuple(passages))

    def publish(self, tenant, subject, context, answer, citations):
        if (tenant, subject) != (context.tenant, context.subject):
            raise PermissionError("Invalid context owner")
        if not context.passages or not citations or len(answer) > MAX_ANSWER_CHARS:
            raise ValueError("No grounded answer or answer exceeds the limit")
        allowed = {reference for reference, _ in context.passages}
        if len(citations) > len(allowed) or any(ref not in allowed for ref in citations):
            raise ValueError("Citation outside the authorized context")
        for reference, original_text in context.passages:
            if self.read_authorized(tenant, subject, reference) != original_text:
                raise PermissionError("Context changed; rebuild and regenerate")
        return answer


class ContextTests(unittest.TestCase):
    def setUp(self):
        self.service = ContextService()
        self.addCleanup(self.service.db.close)
        with self.service.db:
            self.service.db.executescript("""
                INSERT INTO documents VALUES
                    ('a', 'manual', 2, 'Approved answer', 0),
                    ('a', 'guide', 1, 'Additional context', 0),
                    ('b', 'manual', 2, 'Foreign content', 0);
                INSERT INTO grants VALUES
                    ('a', 'manual', 'alice'), ('a', 'guide', 'alice'),
                    ('b', 'manual', 'bob');
            """)
        self.ref = Reference("a", "manual", 2)
        self.guide = Reference("a", "guide", 1)
        self.foreign = Reference("b", "manual", 2)
        self.candidates = [self.foreign, Reference("a", "manual", 1), self.ref]
        self.context = self.service.build("a", "alice", self.candidates)

    def test_foreign_and_stale_candidates_never_enter_context(self):
        self.assertEqual(self.context.passages, ((self.ref, "Approved answer"),))
        self.assertEqual(
            self.service.publish("a", "alice", self.context, "Grounded", [self.ref]),
            "Grounded",
        )

    def test_revoke_grant_on_warm_candidate_list(self):
        with self.service.db:
            self.service.db.execute("DELETE FROM grants WHERE subject = 'alice'")
        new_context = self.service.build("a", "alice", self.candidates)
        self.assertEqual(new_context.passages, ())
        with self.assertRaises(PermissionError):
            self.service.publish("a", "alice", self.context, "Grounded", [self.ref])

    def test_delete_uncited_passage_while_model_is_running(self):
        context = self.service.build("a", "alice", [self.ref, self.guide])
        with self.service.db:
            self.service.db.execute("UPDATE documents SET deleted = 1 WHERE id = 'guide'")
        with self.assertRaises(PermissionError):
            self.service.publish("a", "alice", context, "Grounded", [self.ref])

    def test_source_revision_changes_mid_generation(self):
        with self.service.db:
            self.service.db.execute(
                "UPDATE documents SET revision = revision + 1 WHERE tenant = 'a'"
            )
        with self.assertRaises(PermissionError):
            self.service.publish("a", "alice", self.context, "Grounded", [self.ref])

    def test_model_cannot_fabricate_citation(self):
        with self.assertRaises(ValueError):
            self.service.publish("a", "alice", self.context, "Grounded", [self.foreign])

    def test_source_failure_blocks_delivery(self):
        self.service.db.execute("DROP TABLE grants")
        with self.assertRaises(PermissionError):
            self.service.publish("a", "alice", self.context, "Grounded", [self.ref])


if __name__ == "__main__":
    unittest.main()
