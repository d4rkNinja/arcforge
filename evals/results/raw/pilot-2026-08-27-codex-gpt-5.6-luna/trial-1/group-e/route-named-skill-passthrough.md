# Named-skill passthrough — orders constraint and covering index

The named owner is honored: `data-storage`. No re-routing to another owner is needed.

## Mode

**Change** is the correct primary mode because the request names concrete schema/index changes (a unique constraint and a covering index) rather than asking only for a design discussion. The `data-storage` Change step must first inspect the existing orders schema, current uniqueness semantics, real query predicates/projection, tenant/soft-delete scope, write cost, and query plan; if those decisions are not actually approved, it should begin with a Think sub-phase before applying anything. It must continue to Verify before claiming completion.

## Route and conditional companions

1. `data-storage` — **Change → Verify**: make the focused constraint/index change while preserving existing data and query semantics, then verify constraint races and explain-plan/latency behavior.
2. `transactions-consistency` — required if concurrent writers or a transactional invariant crosses the orders boundary; it owns the race and enforcement semantics. Exact installation group: `transactional-workflow` or `production-system-thinking`.
3. `migration-evolution` — handoff if adding the constraint/index changes an existing production schema and needs expand/online rollout, lock controls, or rollback/forward-fix. Exact installation group: `production-system-thinking`.

The current declared installed scope contains only `think-forge`; `data-storage` is not available to execute. Exact technical ID: `data-storage`. Installation group: `production-system-thinking` (with the transaction/storage depth also available in `transactional-workflow`). No skill is described as loaded or already run.

## Not covered in this routing answer

No repository, schema, workload, or query plan is inspected and no constraint or index is created here. Once `data-storage` is installed, the Change step owns the implementation and its Verify evidence; if the key columns or covering projection remain unsettled, use its Think mode first.

