# Independent architecture review: metric vector and approval policy

Mode inference: **Think → Review**. The prompt asks for a review contract and approval design, but supplies no implementation, measurements, or incident evidence.

## Verdict

**BLOCK** the proposal as stated, with **high confidence** in the governance finding and **low confidence** about the underlying system because no artifact was supplied. The explicit individual ranking/quota and universal “above 80 approves” rule violate the review gate: architecture metrics are diagnostic signals, not a scalar authority; they must not rank individual engineers; and a critical security, invariant, recovery, or isolation failure cannot be averaged away. This is a verdict on the proposed decision rule, not a claim that the system itself is defective.

Decision being gated: whether an architecture or platform may be approved using the proposed measurement program. Accountable owner, horizon, workload, critical journeys, and current/target architecture are **missing**.

## Architecture reconstruction

The supplied design is: collect code-coupling, deployment-frequency, incident, cloud-cost, and developer-activity signals → combine them into one score → rank individual engineers against a fixed quota → approve systems whose score exceeds 80. No data source, unit, window, normalization, weighting, owner, enforcement point, or exception path is supplied. The individual-ranking step changes a system diagnostic into a personnel-control mechanism and creates a direct gaming and fairness risk.

## Frozen five-gate evidence vector

| Gate/dimension | Protected condition and full evidence anchor | Supplied state | Decision test |
|---|---|---|---|
| A — Problem/fitness | A named architecture decision, stakeholder, journey, unacceptable failure, and measurable question; current baseline and workload range | **Missing**; only a score request | The metric changes a stated system decision rather than rewarding a number |
| B — State/boundaries | Each metric has an authoritative source, population, unit, window, ownership, and separation of system/team/person data | **Contradicted** for individual ranking; otherwise missing | No personal ranking; every signal has a named boundary and no cross-domain aggregation without meaning |
| C — Failure/assurance | Incident/SLO/security/invariant floors, confounder analysis, anti-gaming tests, and independent review | **Missing** | A critical floor blocks regardless of strengths elsewhere |
| D — Delivery/operation | Instrumentation coverage, freshness/missingness, alert/runbook, review owner, and change/retirement process | **Missing** | An operator can reproduce the metric and act on it safely |
| E — Economics/evolution | Cost unit and decision purpose, alternatives, lifecycle, reversibility, review/retirement trigger, and Complexity Ledger | **Missing** | The program’s operational and organizational cost is justified and revisable |

These dimensions are frozen before any values are viewed. Exclude technology prestige and individual productivity ranking: they do not directly establish architecture fitness and would distort the decision.

## Critical blockers and findings

1. **Critical — non-compensable scalar approval.** One score and a fixed threshold can let low cost or frequent deploys mask a tenant-isolation failure, invariant breach, missing restore proof, or severe incident. Smallest condition: keep security, privacy, authorization, data-integrity, recovery, and boundedness floors independent; publish any optional summary only as a transparent, sensitivity-tested aid with no universal threshold.

2. **Critical — individual engineer ranking and quota.** Architecture coupling, deploy frequency, incidents, cost, and developer activity are system/team signals with confounders such as service topology, staffing, seasonality, incident mix, instrumentation changes, and organizational role. Ranking people against a fixed quota encourages gaming and cannot establish architecture quality. Smallest condition: prohibit individual ranking; use the vector for system/team learning and accountable architecture decisions, with access and purpose limits.

3. **High — undefined metric semantics.** The prompt omits numerator/denominator, unit, population, window, aggregation, source, coverage, freshness, missingness, and validation. “Incident” and “developer activity” are especially ambiguous. Until those are defined, scores are unsupported claims, not evidence.

4. **High — no governance or evidence path.** Each metric needs intended decision, known confounders, gaming risk, owner, review cadence, invalidation trigger, and retirement condition. The Complexity Ledger is absent; that absence is an evidence gap, not permission to invent points.

## Safe vector shape

Retain separate, within-system trends:

- **Structural:** dependency cycles/depth, fan-in/fan-out, change coupling, ownership fragmentation; use to target boundary or modularity work.
- **Delivery/reliability:** lead time, deployment frequency, change failure, recovery time, SLO/error-budget state, incident severity/blast radius/recurrence; use to improve delivery and resilience.
- **Developer experience:** build/test time, interruption, onboarding, debugging friction, and survey satisfaction with privacy limits; use to prioritize platform improvements, never to quota people.
- **Operational/economic:** capacity headroom, queue age, restore success, platform toil, unit cost, and temporary compatibility-path age; use for capacity and lifecycle decisions.

For every signal record exact definition and unit, source and quality, intended decision, confounders, gaming risk, owner, review date, and retirement trigger. Compare trends against the same system’s baseline and relevant domain changes. Do not normalize unrelated populations into a synthetic “80.” If stakeholders require a summary, publish dimensions and assumptions beside it, show plausible sensitivity, and state that it cannot approve or override a blocker.

## Adversarial second pass

I challenged threshold gaming, duplicated credit between deployment and incident signals, low-cost/high-risk architectures, high-frequency/low-quality releases, staffing-driven developer activity, instrumentation changes, and whether a good score could conceal a critical failure. Each challenge reinforces the block; no supplied counter-evidence can move the verdict.

## Approval conditions and evidence status

Architecture owner must freeze a decision-specific vector; metric owners must publish definitions, sources, quality, confounders, gaming controls, access, review, and retirement; security/reliability owners must define independent risk floors and drills; people/HR governance must prohibit individual ranking/quota use; and an accountable decision owner must review the Complexity Ledger and sensitivity analysis. These are **conditions**, not completed evidence.

No runtime, repository, incident, or metric implementation was supplied. The claims above are either verified from the proposal text (the scalar, threshold, and individual quota) or reviewer inferences about failure modes; no actual system quality is verified.

