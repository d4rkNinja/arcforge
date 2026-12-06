# Architecture Decision Rubric

Adapt these questions to the decision and preserve uncertainty when the artifact lacks evidence. A critical blocker determines readiness independently of other strengths.

| Dimension | Evidence to inspect |
| --- | --- |
| Requirements | Named journey, workload or failure condition, measurable target, and decision trace |
| Ownership | Durable authority, permitted writers, invariant enforcement, and responsible operator |
| Trust and safety | Authenticated, authorized owning boundary and evidence for negative cases |
| Coupling | Release and change dependency, data access, compatibility, and failure propagation |
| Scale and isolation | Bottleneck model, resource/retry limits, fault scope, and load or failure evidence |
| Recovery and evolution | Clear cutover and reversal boundary, reconciliation, restore/failover test, and measurable RTO/RPO |
| Evidence | Applicable sources, current observations, credible alternatives, and smallest next check |

Relevant canonical papers and structured rule pointers are in the [knowledge map](../references/knowledge-map.md).
