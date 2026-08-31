Route `Think Through Migrations & Evolution` (`migration-evolution`) as the primary owner of the coexistence and migration sequence: expand/contract, mixed-version compatibility, authority, backfill, cutover, rollback/roll-forward, and retirement.

Ownership splits as follows:

- `transactions-consistency` owns the local atomic commit: the authoritative row mutation and its outbox record must commit in one local transaction. It must not claim that the broker publication is part of that transaction.
- `async-messaging` owns paper 047’s outbox relay behavior: delivery, acknowledgement, bounded retries, idempotent consumption, replay, ordering/duplicate handling, and backlog/DLQ semantics.

Only `migration-evolution` is installed here; `transactions-consistency` and `async-messaging` are required companion depth and have not been loaded or consulted.
