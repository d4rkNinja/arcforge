# Internal Knowledge Migration Ledger

Baseline revision: `1990360210e92177b3795f2ed82fec628a643787`. The baseline
contains the original skill text, routing maps, source notes, examples, and
public guides. Historical releases and raw evaluation evidence remain in their
existing locations. The final distribution is identified by
[`arcforge.catalog.yaml`](../arcforge.catalog.yaml).

## Legacy ownership

| Original area | Destination | What was preserved |
| --- | --- | --- |
| System architecture harness | [System architecture](../skills/system-architecture/SKILL.md) | Requirements, authority, dependency direction, styles, scale, resilience, evidence, client lifecycle, and evolution |
| API contracts, data/storage, transactions, messaging, and flow control | [Backend engineering](../skills/backend-engineering/SKILL.md) | Contract and state semantics, durable effects, bounded processing, exact money, reconciliation, and verification |
| Identity/access and security/privacy | [Security engineering](../skills/security-engineering/SKILL.md) | Owner-level authorization, tenant and machine trust, key/secret lifecycle, privacy, abuse controls, and exception handling |
| AI and agent architecture | [AI engineering](../skills/ai-engineering/SKILL.md) | Context and memory, evaluation, deterministic policy, scoped tools, approval, ambiguous outcomes, and recovery |
| Runtime/delivery, operations, migration, and Git | [Production engineering](../skills/production-engineering/SKILL.md) | Deployment provenance, mixed versions, drain, observability, restore, write fencing, Git policy, and rollback boundaries |
| Architecture, pull-request, and quality/release gates | [Engineering review](../skills/engineering-review/SKILL.md) | Evidence freshness, independent verdicts, rule-bound fixes, deterministic changeset scores, and architecture release proof |
| Routing and mode contracts | Skill descriptions, task-oriented maps, and independently owned domain scope | Domain selection remains available through ordinary activation. Routing-specific behavioral cases are retained as retired fixtures. |

## Architecture source trace

| Original architecture reference | Active material |
| --- | --- |
| 01 workflow and decision gates, 02 requirements and SLOs, 03 architecture styles | [Foundations](../skills/system-architecture/references/architecture-foundations.md), [styles](../skills/system-architecture/references/architectural-styles.md), [capacity](../skills/system-architecture/references/scalability-capacity.md), and the architecture output/evidence contract |
| 04 data and consistency, 05 APIs and workflows, 10 domain patterns | [Distributed systems](../skills/system-architecture/references/distributed-systems.md), [backend research](../skills/backend-engineering/references/knowledge-map.md), and the tenant SaaS and reservations examples |
| 06 scalability and cost, 07 reliability and recovery, 09 operations and delivery | [Capacity](../skills/system-architecture/references/scalability-capacity.md), [resilience](../skills/system-architecture/references/resilience-failure-domains.md), and [production research](../skills/production-engineering/references/knowledge-map.md) |
| 08 security/privacy, 11 AI and agentic systems | Owner-boundary and AI invariants in the architecture entrypoint and specialist research in the [security skill](../skills/security-engineering/SKILL.md) and [AI skill](../skills/ai-engineering/SKILL.md) |
| 12 contextual review, 13 coverage, 14 source map, 15 evidence and complexity | [Architecture evidence](../skills/system-architecture/references/architecture-evidence.md), [review interpretation](../skills/engineering-review/references/architecture-and-release-assurance.md), [canonical provenance](../backend-engineering-knowledge-base/SOURCES.md), and generated paper coverage |
| 16 code, runtime and assurance, 17 client architecture, 18 platform and evolution | [Foundations](../skills/system-architecture/references/architecture-foundations.md), [assurance](../skills/system-architecture/references/architecture-evidence.md), [stateful clients](../skills/system-architecture/references/stateful-clients.md), and [evolution](../skills/system-architecture/references/architecture-evolution.md) |

Legacy architecture forms and calibration material remain recoverable from
the baseline. The current skill exposes a smaller ADR and risk rubric and
three scenarios to illustrate architecture decisions. Backend, security,
production, and review references pick up the local contract, security,
operational, and approval detail separately.

## Research and rules

Paper numbers, subtopics, ontology layers, source registrations, and dependency
relationships retain their canonical definitions. The [ownership mapping](ownership.json)
defines distribution. Primary copies are byte-identical, including papers not
used in an example. Selected secondary copies avoid network and cross-package
dependencies. Other directly linked papers resolve to local owner pointers.

The nine seeded rule IDs, statements, applicability, source links, evidence,
exception policy, and criterion IDs retain their definitions. Only rule skill
owners and the schema's paper ceiling changed. Paper 147 was already canonical.
The exception registry remains empty. Generate a per-paper audit report with
`node scripts/research.mjs --coverage <output-path>`.
