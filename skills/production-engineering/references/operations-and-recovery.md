# Operations and recovery

Use when asking whether operators can detect a bad outcome, contain it, recover the authoritative state and demonstrate that a critical journey works again.

## Tie signals to user outcomes

For each critical journey, name an SLI, valid population, threshold/window, owner, alert action, and runbook. Focus on what a user received, such as durable checkout completion within the promised time. Use resource and dependency signals for diagnosis and early warning. Pair queue depth with oldest eligible work, lag from source to durable effect, retries and poison counts. A queue of ten jobs where the oldest job is twenty minutes old can be more urgent than a rapidly draining queue of a thousand.

Separate structured logs, metrics, traces and durable audit. Use bounded labels for aggregation and place approved correlation identifiers in redacted logs or traces. Avoid tenant/user IDs and untrusted strings in metric labels. Propagate trace linkage across async boundaries with finite sampling and an explicit failure policy. Bound telemetry queues and surface exporter loss. Route audit to access-controlled evidence with the actor, action, target, outcome, policy context and integrity requirements.

## Runbooks and incident decisions

For each material failure, record detection, alert owner, authority, diagnostic checks, containment limits, escalation, communication, recovery verification and when to stand down. Link the runbook revision from the alert and rehearse it. For example, pause an outbox relay if its retry load threatens the checkout database but keep a visible oldest-unpublished age and enough retention to replay safely. Measure business-effect parity after replay before clearing the incident. Derive corrective actions from causal dependencies, failed assumptions and amplifying conditions, with a test or instrumentation change and an owner.

## Rehearse recovery

- Select data, dependencies, generation retention and restore point by failure class. A replica can propagate destructive changes. Prove the ability to reconstruct state from an independent recovery point, including database and event positions, object versions, keys and recovery permissions, identities, configuration, indexes or input needed to rebuild them, and third-party reconciliation.
- Restore into isolation with outbound work and production writes disabled. Validate database and object integrity, authorization and tenant boundaries, and the critical workflows end to end. Exercise missing keys, partial recovery, undetected corruption predating the newest snapshot, and failing recovery dependencies.
- Place timestamped, ordered sentinel writes around the recovery boundary and capture their acknowledgments independently. Compare the restored application state and replay position with the acknowledged sequence. Measure RPO against the latest contiguous recoverable acknowledged effect relative to the scenario's loss/cutover instant, and count missing or duplicate effects. Measure RTO from loss of the agreed service capability through validated service restoration, including identification, restore, replay and acceptance. Keep goals and measured results separate and name the tested system, artifact, config, runbook revision and drill date. Record traffic approval and gaps.
- Name the human or governed role that declares and authorizes failover, the operator or automation owner executing and fencing it, and the independent business or service authority approving invariants and traffic restoration. Mark a missing role unknown. For failback, preserve a write-safe migration back with reconciliation and proof.

ARC-CRIT-006 applies to snapshot, archive, replica and backup recovery claims. Describe each backup mechanism together with its verified restore behavior. Capture activity is a useful health signal. Establish recoverability with an executed restore drill and application validation.

## Regional authority

For each write path define owner, routing, commit and acknowledgment boundary, allowed lag and stale reads, conflict policy, partition availability, fencing and residency. Focus on the old writer that lost access to coordination but still reaches storage. A promotion is safe only when the old epoch loses authority at the commit boundary or an equivalent protocol maintains the invariant. DNS redirects alone leave old connections and writers alive.

Test one-way partition, old-writer recovery, rolled-back config, lag reversal, divergent or unacknowledged effects, key access, and failback. Choose between fail-closed, designated write region, per-key ownership, quorum-backed writes or application-specific merge from the actual invariant. For an asynchronous standby, acknowledgments ahead of its recovered position may be lost. Publish that exposure and reconcile the survivors before promoting. ARC-CRIT-007 requires evidence of these semantics whenever regional authority can change.

## Research basis

- Papers 056–059 and 137, implementation subtopics and verification, establish instrumentation scope, cardinality, probe safety, causal tracing and async health.
- Papers 076–078, correctness and recovery drills, govern independent restore points, protected recovery access, integrity validation, and measured RPO/RTO. Paper 076 owns ARC-CRIT-006.
- Papers 132, 097, 100, and 103 support regional control, availability, replication and fenced authority. Paper 132 owns ARC-CRIT-007.
- Papers 138–139, lifecycle and testing, support mitigation, escalation and independently accepted recovery. The checkout relay scenario is ArcForge application guidance. Use the [knowledge map](knowledge-map.md) to find applicable source sections.

## Adaptive verification

Verify startup, config precedence, health, restart, drain, pool and worker termination, failure paths and resource constraints through safe local execution where it affects acceptance. Keep deployment and recovery requirements even for a single managed server. For data migrations exercise mixed reader/writer versions, interrupted/repeated backfills, duplicate effects, reconciliation, cutover and rollback or forward repair in an isolated fixture. Do not mutate production to gather routine evidence.

Discover only decision-relevant capabilities. Record `PRESENT`, `ABSENT`, `REQUIRED_BUT_MISSING`, `UNKNOWN`, `UNSUPPORTED` or `OUT_OF_SCOPE` when a capability profile is useful. For requirements, use `PASS` for sufficient evidence, `FAIL` for a demonstrated violation (including proven absence of a required control), `UNKNOWN` for insufficient evidence, and `NOT_APPLICABLE` only for a justified exclusion. Inaccessibility does not establish absence. Freeze material acceptance and evaluation criteria before comparison.

For substantial work, map the original requirement, normative strength and enforcement to candidate enforcement, expected benefit, potential regression, check and remaining uncertainty. Include affected business, security, compatibility, data, testing and operational obligations. Preserve unresolved behavior; ask only about consequential uncertainty or authority and carry on with independent checks.

Register each observation as it occurs: stable requirement ID, domain, applicability, expected behavior, method, evidence type, outcome, candidate/artifact locator, raw observations and limitations. Use `OBSERVED_FACT`, `STATIC_INSPECTION`, `DETERMINISTIC_TEST`, `RUNTIME_OBSERVATION`, `BENCHMARK_RESULT`, `SEMANTIC_REVIEW`, `USER_CONFIRMED_REQUIREMENT`, `RESEARCH_SUPPORTED_CLAIM`, `ASSUMPTION`, `ESTIMATE` or `PLANNED_CHECK`. A short note or table suffices; no shared service or mandatory file. Recover actual missing records and run remaining relevant checks you can safely execute; explain any blocked test and its effect on the conclusion.

Select checks yourself. Inspect scripts, hooks, targets, privileges, dependencies and data flow; run relevant trusted local tests, builds, checks or isolated fixtures within authority. Never run unknown scripts or hooks, expose secrets, or reproduce exploits. Do not automatically run destructive migrations, production writes or deployments, privileged operations, external tests outside scope, or unapproved paid workloads. If runtime checks are blocked, complete relevant static checks and keep runtime evidence unknown. Designs label unexecuted validation as planned.

For performance, identify the metric, unit, workload, environment, revision, hardware, configuration, cache state, method, sample count and limitations. Label static estimate, analytical model, local or integration benchmark, or production telemetry distinctly. Prefer median and supported tails, retain raw counts, and report correctness alongside performance. For matched conditions and a positive baseline, reduction (%) = 100 × (baseline − candidate) / baseline; throughput increase (%) = 100 × (candidate − baseline) / baseline. Withhold uplift on incompatible conditions, missing baselines or invalid denominators. No measurement or score waives a critical blocker.

## Service and recovery measures

Availability SLI = successful eligible requests / eligible requests; latency SLI = eligible requests meeting the latency threshold / eligible requests. With matching event definitions and windows, allowed bad-event fraction = 1 − SLO fraction; burn rate = observed bad-event fraction / allowed bad-event fraction. Do not confuse the initial budget with the remaining budget. Undefined ratios stay unavailable; use confirmed objectives for acceptance and label proposed targets as illustrative. [SRE SLOs](https://sre.google/sre-book/service-level-objectives/) and [Burn-rate alerting](https://sre.google/workbook/alerting-on-slos/) inform selection; see canonical 057 and 059 in the [knowledge map](knowledge-map.md).

Record backup existence and integrity separately from isolated restore, reconciliation and business acceptance. Measure observed recovery duration from the defined loss of agreed service capability through validated restoration, including detection, restoration and validation. Observed data-loss window is the reference failure or cutover time minus the latest recoverable authoritative data time. Name both boundaries and compare to required RTO/RPO.

