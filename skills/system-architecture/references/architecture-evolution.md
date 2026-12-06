# Architecture Evolution

**Use for** extraction, consolidation, replacement, cutover, and engineering governance. Design safe intermediate states as carefully as the destination.

## Select the seam

Trace change coupling, access to private state, runtime calls, deployment cadence, ownership, and incidents. Establish a stable interface and move invariants into a coherent owner before creating a remote boundary. Strangler routing works when a facade can split traffic or functions and preserve identity, contracts, and authority. Branch by abstraction fits an in-process substitution. Expand-contract supports mixed versions of a schema, API, event, or configuration. A rewrite needs evidence that incremental replacement cannot meet a real requirement or carries greater lifecycle cost. Consolidation is a valid choice if services always ship together, have one owner, share writable tables, or form synchronous cycles.

## Make each transition recoverable

For each state identify the writer, permissible readers and writers by version, data movement, evidence gates, rollback target, forward repair, and operator. Add a compatible representation while retaining the current authority. Backfill version-aware data and capture concurrent changes from durable history or transactional intent. Reconcile keys, versions, and business invariants across representative workloads. Shadow traffic must suppress side effects. Cutover changes authority once via a fenced or transactional transition, drains or rejects late writes, and treats observed parity and lag as specific gates, including what happens on an abort.

Rollback is a transition with preconditions. Before the new owner commits an unrepresentable state, reverse routing only if authority can safely revert and old state is current. After that threshold, use a compatible forward fix or explicit compensations and reconciliation. Retire old paths after slow consumers, retry/replay horizons, and supported versions are accounted for. Test mixed versions and restored old state as well as the happy path. Give temporary components a removal owner, deadline or observable trigger, and dependencies.

## Govern change with evidence

Record requirements, owners, total cost, security boundaries, and decision triggers in an ADR. Compare the cost of building, coordination, running both states, support, on-call, migration, and exit. Treat debt as an actual future cost or risk with an owner and repayment trigger. Compare monorepo/polyrepo according to change coupling, access boundaries, common version policy, and measured build feedback. Maintain a safe default platform path and require scoped, reviewed exceptions with compensating controls, expiry, and real authorization.

Metrics should support decisions. Use change coupling, deployment failure and recovery, toil and onboarding, SLO breach, restore evidence, and cost per outcome when applicable. Document unit, population, source quality, confounders, privacy, gaming risk, owner, and review trigger. Compare like-for-like baselines. A scalar or an individual quota cannot establish engineering quality or remove a critical blocker.

**Research.** Canonical 084–086 cover viable extraction and enforceable boundaries. Canonical 136 covers legacy coexistence and integration, 124 covers reconciliation, and 132 covers regional authority transitions. See the [knowledge map](knowledge-map.md). [Fowler's Strangler Fig](https://martinfowler.com/bliki/StranglerFigApplication.html) provides the incremental replacement pattern.
