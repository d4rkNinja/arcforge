# Architecture Foundations

**Use for** decomposition, requirements, code-level dependency direction, abstraction, and architectural fitness. The examples below interpret canonical research, and their numerical targets are illustrative.

## Architecture drivers

Separate functional goals (who performs which journey), non-goals, mandatory constraints, and quality attributes. A quality-attribute scenario names the source, stimulus, operating environment, affected system, expected response, and measure. “Fast reporting” leaves design choices open. “At peak checkout load, a tenant admin receives a complete 30-day report or an accepted asynchronous job within 800 ms p95” makes latency, isolation, and freshness observable. Put workload, affected users, and measurement window on each target. Identify conflicting targets, such as stale-safe reads versus strict revocation, before selecting mechanisms.

Keep critical invariants in their owning component and document what it can prove. Identify authority, enforcement point, permitted readers and writers, and the owner who fixes drift. A scoped authorization check in the owning service or module must also cover jobs and internal calls. Trace where data crosses trust boundaries, who can act on it, the lifecycle of copies, and what can be audited or recovered.

## Decomposition and dependency direction

Group policies that change for the same reason. Hide decisions likely to change, such as a tax provider or pricing policy. A high-cohesion interface exposes use cases and semantics such as charge authorization, money units, deadline, and idempotency scope. A shared entity library spreading internal schema across independently evolving teams couples releases even if clients can compile separately.

Keep business policy independent of delivery and storage adapters where substitution or test isolation has value. Define ports at the policy boundary around needed semantics. Reuse abstractions when callers have the same reasons to change and substitutable behavior for errors, cancellation, lifecycle, and performance. Prefer a concrete implementation until repeated change or an actual substitution justifies an abstraction. Shared source dependencies need a maintenance and compatibility owner, version policy, and a way to detect security or licensing changes.

Inspect imports, service calls, data access grants, incident traces, co-change history, and release dependencies. A synchronous cycle, cross-module table write, and two teams waiting on a coordinated deploy are three different coupling mechanisms. A facade can stabilize calls while the dependency gets inverted. A local merge or modular boundary may eliminate shared-state coordination with less risk than a network hop.

## Decisions and fitness functions

Use the [ADR form](../assets/adr.md) when a durable decision record will help. Capture the requirements, alternatives, trade-off, owner, evidence, and revisit trigger. Record the operating complexity added by the decision, including new authorities, on-call work, failure and data repair, cost, and removal path.

Choose fitness functions that catch likely regression. A dependency graph check can reject cycles and imports of another module's persistence implementation. An integration test can reject writes with another module's database role. Contract tests across independently released versions catch protocol mistakes, while a rolling-deploy journey test detects semantic skew. Track coordinated deployments or change propagation when separation was meant to improve autonomy. A clean import graph alone cannot prove independent failure or release behavior.

## Research

- Canonical 084 §§4–7 and 086 §§4–8, 14, 17 support module ownership, dependency rules, migration, and checks. Canonical 087–089 add code structure, abstraction contracts, and dependency lifecycle. Find exact sections in the [knowledge map](knowledge-map.md).
- [Parnas, On the Criteria To Be Used in Decomposing Systems into Modules](https://doi.org/10.1145/361598.361623) motivates information hiding. Local change patterns and ownership determine where a seam pays for itself.
- [SEI, Scenario-Based Analysis of Software Architecture](https://www.sei.cmu.edu/library/scenario-based-analysis-of-software-architecture/) grounds quality-attribute scenarios and design assessment.
