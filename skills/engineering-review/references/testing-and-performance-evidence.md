# Testing and performance evidence

Use this when reviewing a test strategy, a bug fix's proof, a performance claim, or
a release gate. Papers 090-095 are the canonical owners; this file connects them to
review decisions. Treat a passing suite as evidence only for what it exercises.

## Map each claim to a faithful layer

For every asserted behavior, name the mechanism that can violate it and the lowest
test layer that actually includes that mechanism. Pure units prove local logic.
Integration tests prove real database constraints, isolation, serialization,
protocol, and provider behavior. End-to-end tests prove wiring and user-visible
flow. A mock cannot prove the semantics of the boundary it replaces.
[090 §3, 7.1-7.6](papers/cross-cutting/090-testing-foundations.md)

A useful review table is: claim -> failure mechanism -> test layer -> observed
result -> missing evidence. A test that would pass with the bug present is not
evidence for the fix.

## Determinism and reproducibility

Control time, randomness, concurrency, external dependencies, and cleanup. A
failing case must be reproducible from its captured seed, clock, versions,
fixture schema, and fault schedule. Shared mutable fixtures, real network calls,
and order-dependent tests produce flaky evidence that cannot support a verdict.
[090 §5](papers/cross-cutting/090-testing-foundations.md), [091 Test Data](papers/cross-cutting/091-test-data.md)

## Concurrency, failure, and adversarial cases

- Race and lost-update claims need conflicting writers started from a controlled
  interleaving at the deployed isolation level, with the loser outcome and final
  persisted state asserted. Repeated stress runs can discover interleavings; they
  do not prove absence. [092 Concurrency Testing](papers/cross-cutting/092-concurrency-testing.md)
- Failure claims need injection before and after each commit or publication
  boundary, duplicate delivery, timeout with an ambiguous outcome, and recovery or
  reconciliation. Assert the business state, not only the HTTP status.
  [093 Failure Testing](papers/cross-cutting/093-failure-testing.md)
- Property tests should encode domain invariants, not reimplement the function.
  Fuzz at parsing and trust boundaries with bounded resources. Mutation results
  indicate assertion strength; a mutation score is not a release gate by itself.
- Test data must preserve relevant distribution and shape without real personal
  data. Isolate tenant, key, and sequence state per test and clean up.

## Performance evidence

A performance claim is a capacity experiment, not one latency number.
[090 §3 invariant 4](papers/cross-cutting/090-testing-foundations.md),
[094 Load and Performance Testing](papers/cross-cutting/094-load-and-performance-testing.md),
[095 Performance Engineering](papers/cross-cutting/095-performance-engineering.md)

Require:

1. **Workload model.** Arrival rate and shape, operation mix, payload distribution,
   cardinality and skew, cache warmth, think time, background load, and the SLO.
2. **Environment.** Hardware, CPU and memory limits, storage, network, runtime and
   dependency versions, dataset size, and isolation from other tenants.
3. **Method.** Warm-up, repetitions, variance or confidence, open versus closed
   loop, and the exact change compared against an otherwise identical baseline.
4. **Observations.** Units, p50/p95/p99 and max, throughput of successful work,
   error classes, saturation of the actual bottleneck, queue and pool depth,
   dependency limits, retry amplification, and cost.
5. **Interpretation.** State what the data supports and what it does not. A
   complexity improvement is a hypothesis until measured under the real workload.
   A mean without a tail, a benchmark without a baseline, or a "100x" claim without
   a reproducible comparison is not evidence.

Distinguish load (expected peak), stress (beyond capacity, checking graceful
failure), and soak (leak, fragmentation, and degradation over time). Capacity is
the highest sustainable load meeting the SLO with failover and retry headroom,
not the highest number observed before collapse.

## Classify review findings

Report each as confirmed defect, evidence gap, or false positive. A speculative
performance or concurrency concern with no failing scenario is an evidence gap,
not a confirmed bug. State the smallest check that would resolve it. Do not
accept a favorable aggregate score in place of a missing critical control
(ARC-CRIT-009).

## Adaptive verification

Use exact candidate and scope, not the author's claimed result. A docs-only change may need a link check but no DB benchmark; a migration needs coexistence and recovery proof, an identity change needs authority and session evidence, and an AI tool change needs deterministic authority/effect evidence. Run safe reviewer-selected checks without modifying the candidate, inspect results and recheck identity. Distinguish confirmed defects, evidence gaps, unverified concerns, optional improvements and false positives. Report no findings when supported.

Discover only decision-relevant capabilities. Record `PRESENT`, `ABSENT`, `REQUIRED_BUT_MISSING`, `UNKNOWN`, `UNSUPPORTED` or `OUT_OF_SCOPE` when a capability profile is useful. For requirements, use `PASS` for sufficient evidence, `FAIL` for a demonstrated violation (including proven absence of a required control), `UNKNOWN` for insufficient evidence, and `NOT_APPLICABLE` only for a justified exclusion. Inaccessibility does not establish absence. Freeze material acceptance and evaluation criteria before comparison.

For substantial work, map the original requirement, normative strength and enforcement to candidate enforcement, expected benefit, potential regression, check and remaining uncertainty. Include affected business, security, compatibility, data, testing and operational obligations. Preserve unresolved behavior; ask only about consequential uncertainty or authority and carry on with independent checks.

Register each observation as it occurs: stable requirement ID, domain, applicability, expected behavior, method, evidence type, outcome, candidate/artifact locator, raw observations and limitations. Use `OBSERVED_FACT`, `STATIC_INSPECTION`, `DETERMINISTIC_TEST`, `RUNTIME_OBSERVATION`, `BENCHMARK_RESULT`, `SEMANTIC_REVIEW`, `USER_CONFIRMED_REQUIREMENT`, `RESEARCH_SUPPORTED_CLAIM`, `ASSUMPTION`, `ESTIMATE` or `PLANNED_CHECK`. A short note or table suffices; no shared service or mandatory file. Recover actual missing records and run remaining relevant checks you can safely execute; explain any blocked test and its effect on the conclusion.

Select checks yourself. Inspect scripts, hooks, targets, privileges, dependencies and data flow; run relevant trusted local tests, builds, checks or isolated fixtures within authority. Never run unknown scripts or hooks, expose secrets, or reproduce exploits. Do not automatically run destructive migrations, production writes or deployments, privileged operations, external tests outside scope, or unapproved paid workloads. If runtime checks are blocked, complete relevant static checks and keep runtime evidence unknown. Designs label unexecuted validation as planned.

For performance, identify the metric, unit, workload, environment, revision, hardware, configuration, cache state, method, sample count and limitations. Label static estimate, analytical model, local or integration benchmark, or production telemetry distinctly. Prefer median and supported tails, retain raw counts, and report correctness alongside performance. For matched conditions and a positive baseline, reduction (%) = 100 × (baseline − candidate) / baseline; throughput increase (%) = 100 × (candidate − baseline) / baseline. Withhold uplift on incompatible conditions, missing baselines or invalid denominators. No measurement or score waives a critical blocker.
