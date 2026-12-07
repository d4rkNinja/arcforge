import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from pathlib import Path
from threading import Barrier

import order_outbox as example


class OrderOutboxTest(unittest.TestCase):
    def setUp(self):
        workspace = tempfile.TemporaryDirectory()
        self.addCleanup(workspace.cleanup)
        root = Path(workspace.name)
        self.orders = root / "orders.sqlite"
        self.broker = root / "broker.sqlite"
        self.projection = root / "projection.sqlite"
        example.initialize(self.orders, example.ORDER_SCHEMA)
        example.initialize(self.broker, example.BROKER_SCHEMA)
        example.initialize(self.projection, example.INBOX_SCHEMA)
        with example.transaction(self.orders) as connection:
            connection.executemany(
                "INSERT INTO inventory VALUES (?, 'sku', ?)", (("tenant-a", 1), ("tenant-b", 10))
            )

    def create(self, key, quantity=1, *, tenant="tenant-a", caller="alice", **kwargs):
        return example.create_order(self.orders, tenant, caller, key, "sku", quantity, **kwargs)

    def rows(self, path, query):
        with closing(example.connect(path)) as connection:
            return connection.execute(query).fetchall()

    def publish(self, event):
        example.broker_publish(self.broker, event)

    def run_concurrently(self, *keys):
        start = Barrier(len(keys), timeout=5)

        def create(key):
            start.wait()
            return self.create(key)

        with ThreadPoolExecutor(max_workers=len(keys)) as workers:
            return list(workers.map(create, keys, timeout=10))

    def test_two_buyers_cannot_oversell_last_unit(self):
        results = self.run_concurrently("first", "second")
        self.assertEqual(1, sum(result.accepted for result in results))
        self.assertEqual([(0,)], self.rows(self.orders, "SELECT available FROM inventory WHERE tenant='tenant-a'"))
        self.assertEqual([(1,)], self.rows(self.orders, "SELECT count(*) FROM outbox"))
        self.assertEqual([(2,)], self.rows(self.orders, "SELECT count(*) FROM create_order_results"))

    def test_duplicate_requests_share_one_result_and_check_scope(self):
        first, second = self.run_concurrently("same", "same")
        self.assertTrue(first.accepted)
        self.assertEqual(first, second)
        self.assertEqual(first, self.create("same"))
        with self.assertRaises(example.KeyConflict):
            self.create("same", quantity=2)
        self.assertTrue(self.create("same", tenant="tenant-b").accepted)
        self.assertFalse(self.create("same", caller="bob").accepted)
        self.assertEqual([(2,)], self.rows(self.orders, "SELECT count(*) FROM orders"))

    def test_decline_is_terminal_for_that_identity(self):
        rejected = self.create("retry", quantity=2)
        self.assertFalse(rejected.accepted)
        with example.transaction(self.orders) as connection:
            connection.execute("UPDATE inventory SET available = 2 WHERE tenant = 'tenant-a'")
        self.assertEqual(rejected, self.create("retry", quantity=2))
        self.assertTrue(self.create("new-intent", quantity=2).accepted)

    def test_abort_before_commit_discards_state_and_intent(self):
        def fail():
            raise RuntimeError("before commit")

        with self.assertRaisesRegex(RuntimeError, "before commit"):
            self.create("first", before_commit=fail)
        self.assertEqual([(0,)], self.rows(self.orders, "SELECT count(*) FROM orders"))
        self.assertEqual([(0,)], self.rows(self.orders, "SELECT count(*) FROM create_order_results"))
        self.assertFalse(example.publish_one(self.orders, self.publish))
        self.assertTrue(self.create("first").accepted)

    def test_broker_acceptance_and_consumer_ack_loss_are_recoverable(self):
        accepted = self.create("first")
        self.assertEqual([], self.rows(self.broker, "SELECT id FROM deliveries"))

        def lose_publish_ack(event):
            self.publish(event)
            raise TimeoutError("broker acceptance reply lost")

        with self.assertRaises(TimeoutError):
            example.publish_one(self.orders, lose_publish_ack)
        self.assertEqual([("pending", 1)], self.rows(self.orders, "SELECT state, attempts FROM outbox"))
        self.assertTrue(example.publish_one(self.orders, self.publish))
        self.assertEqual([(accepted.order_id,), (accepted.order_id,)], self.rows(self.broker, "SELECT event_id FROM deliveries ORDER BY id"))

        def fail_before_ack():
            raise RuntimeError("after effect before ack")

        with self.assertRaisesRegex(RuntimeError, "before ack"):
            example.consume_one(self.broker, self.projection, before_ack=fail_before_ack)
        self.assertEqual([(0,), (0,)], self.rows(self.broker, "SELECT acknowledged FROM deliveries ORDER BY id"))
        self.assertTrue(example.consume_one(self.broker, self.projection))
        self.assertTrue(example.consume_one(self.broker, self.projection))
        self.assertFalse(example.consume_one(self.broker, self.projection))
        self.assertEqual([("tenant-a", 1)], self.rows(self.projection, "SELECT tenant, accepted FROM order_counts"))
        self.assertEqual([(1,)], self.rows(self.projection, "SELECT count(*) FROM inbox"))

    def test_client_reply_loss_after_commit_replays_the_authoritative_result(self):
        def submit_and_lose_reply():
            self.create("client-retry")
            raise TimeoutError("client reply lost after commit")

        with self.assertRaises(TimeoutError):
            submit_and_lose_reply()
        persisted = self.rows(self.orders, "SELECT id FROM orders")
        self.assertEqual(1, len(persisted))
        replay = self.create("client-retry")
        self.assertTrue(replay.accepted)
        self.assertEqual(persisted, [(replay.order_id,)])
        self.assertEqual(persisted, self.rows(self.orders, "SELECT id FROM orders"))
        self.assertEqual(persisted, self.rows(self.orders, "SELECT order_id FROM outbox"))
        self.assertEqual([(0,)], self.rows(self.orders, "SELECT available FROM inventory WHERE tenant='tenant-a'"))

    def test_all_attempts_consumed_leaves_operator_obligation(self):
        order = self.create("first")

        def broker_unavailable(event):
            raise TimeoutError("send outcome unknown")

        for _ in range(example.MAX_ATTEMPTS):
            with self.assertRaises(TimeoutError):
                example.publish_one(self.orders, broker_unavailable)

        self.assertFalse(example.publish_one(self.orders, self.publish))
        self.assertEqual([(order.order_id, "quarantined", example.MAX_ATTEMPTS)], self.rows(self.orders, "SELECT order_id, state, attempts FROM outbox"))
        self.assertEqual([], self.rows(self.broker, "SELECT id FROM deliveries"))

    def test_full_outbox_refuses_new_work_but_preserves_outcome_lookup(self):
        orders = [self.create(str(index), tenant="tenant-b") for index in range(example.MAX_OUTSTANDING)]
        with self.assertRaises(example.AdmissionFull):
            self.create("extra", tenant="tenant-b")
        self.assertEqual(orders[0], self.create("0", tenant="tenant-b"))
        self.assertTrue(example.publish_one(self.orders, self.publish))
        self.assertTrue(self.create("extra", tenant="tenant-b").accepted)


if __name__ == "__main__":
    unittest.main()
