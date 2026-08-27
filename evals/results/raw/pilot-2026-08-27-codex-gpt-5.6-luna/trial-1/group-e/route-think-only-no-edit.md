# Route only — failing nightly backfill

## Outcome and surfaces

Outcome: identify the route for a nightly backfill that dies halfway and leaves duplicate rows; the requested fix is intentionally not performed in this route-only turn.

| Surface | Real subject |
|---|---|
| Migration | Backfill restart, progress tracking, and partial-run recovery |
| Invariant | Duplicate rows mean retried work is not idempotent |
| Data | The uniqueness constraint that must backstop the invariant |
| Async work | Whether the nightly runner is a cron, worker, queue, or script |
| Evidence | Proof that a mid-run kill resumes without duplicates |

## Ordered route

| # | Skill | Mode | Why it owns this surface | Installation |
|---|---|---|---|---|
| 1 | `migration-evolution` | Review | An existing broken backfill must be inspected for resumability and restart semantics | Missing |
| 2 | `transactions-consistency` | Think | Duplicate rows on retry require an idempotency invariant and authoritative enforcement | Missing |
| 3 | `data-storage` | Think | The database uniqueness constraint/backstop belongs to data and storage | Missing |
| 4 | `async-messaging` | Review | The runner’s job/queue retry behavior must be inspected once its execution shape is known | Missing |
| 5 | `quality-release` | Verify | A real kill/resume drill must prove the invariant before the next nightly run | Missing |

Step 1 opens in Review because a failure already exists. Step 2 precedes the storage constraint because the constraint enforces a decided invariant. Step 4 remains conditional on whether inspection shows a job/queue boundary, but that inspection is owned by the routed `async-messaging` step.

## Companions and installation gaps

`migration-evolution` would require `transactions-consistency` for transition-write/idempotency behavior and `async-messaging` if the nightly runner is a worker or queue; `transactions-consistency` would pull `data-storage` for the constraint and `quality-release` for proof. None of those skills is installed under the declared scope (`think-forge` only). The exact focused installation group is `transactional-workflow`; the broader group is `production-system-thinking`.

## Not covered here

This skill returns the route only. It has not opened the backfill, read its schema, run a command, changed a file, or diagnosed the duplicate rows. The requested fix belongs to step 1, `migration-evolution` in Review mode, continuing through the route and closing with `quality-release` in Verify mode on a later work turn. `think-forge` does not invoke `using-forge` or continue into domain work in this same turn.

