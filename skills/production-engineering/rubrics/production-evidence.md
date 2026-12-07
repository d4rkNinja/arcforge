# Production evidence rubric

Select checks that match the decision and its failure model. Record the claim, exact subject, observed result or evidence gap, and what would change the decision. Keep critical blockers visible even if other checks pass.

| Claim | Acceptance evidence | Critical failure |
|---|---|---|
| Service stays operable at boot, saturation, and shutdown | Versioned config, tested invalid config behavior, observed readiness transition, bounded queue/pool behavior, termination timings and durable in-flight outcomes under load | Unbounded drain, retry or buffering, lost acknowledged work, or runtime admission before critical dependencies are usable |
| Service boundary safely consumes input (083, ARC-CRIT-004) | Principal and provenance at the point of use, validation, owning-resource policy and negative tests at that boundary | Internal status, recent validation elsewhere, or possession of credentials bypasses a required control |
| Release candidate is eligible for promotion (106, 107, 147) | Current hosted evidence for the exact applicable candidate. Attested same digest and relevant config proved on representative traffic. Verified prior digest/config for rollback. | Stale or mutable subject, untrusted execution with privileged access, or exposed credential |
| Data migration is safe through coexistence (029–031, 070–073, 134–136) | Evidence for live old/new writers and readers, delayed replay, interrupted and repeated batches, semantic and version parity, and justified cutover/abort conditions | Data loss, uncoordinated dual writes, stale copy overwriting newer effects, or incompatible rollback assumed viable |
| Recovery meets stated targets (076–078, ARC-CRIT-006) | Dated isolated restore and versioned runbook, measured acknowledged-data gap and elapsed service recovery. Validated dependencies, data integrity and critical journeys. | Backup timer, replica status or unexecuted runbook used as proof of recovery |
| Claimed reliability or delivery performance is evidenced | Confirmed objectives, eligible events and matched windows for service indicators and burn; authoritative deployment and recovery events for delivery measures. See [operations](../references/operations-and-recovery.md#service-and-recovery-measures) and [delivery](../references/git-and-release-integrity.md#delivery-measures). | A decisive promotion claim uses invented targets, missing events, or incomparable populations |
| Regional authority survives failover and failback (132, ARC-CRIT-007) | Partition, old-writer return, fencing, routing, conflict and reconciliation evidence. Separate declaration, execution and independent validation authority. | Both old and new writers can accept conflicting authoritative effects or acknowledgment semantics remain ambiguous |
| Ref/release transition meets policy (147) | Exact observed old and proposed OIDs, scoped authority, fresh checks, post-transition authoritative state and recovery evidence where relevant | Unauthorized mutation, protected bypass by force, blind ambiguous retry, or moving a published version |

A proposed check supplies a validation path. Readiness depends on observed evidence for applicable critical claims. Explicitly state any unrun or out-of-scope check and the residual risk.

