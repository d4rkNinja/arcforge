# ArcForge

ArcForge gives compatible AI coding agents selective access to production engineering knowledge: architecture principles, focused research, reference implementations, and evidence-based review criteria. Its portable Agent Skills work independently or together. ArcForge is not a model and does not replace human engineering judgment.

## What ArcForge provides

- **System architecture** for boundaries, distributed ownership, capacity, resilience, and evolution.
- **Backend engineering** for APIs, data models, transactions, concurrency, durable effects, and bounded resources.
- **Security engineering** for identity, authorization, tenancy, cryptography, secrets, privacy, and abuse controls.
- **AI engineering** for retrieval, agents, memory, tool authority, context assembly, and evaluation.
- **Production engineering** for runtime lifecycle, delivery, observability, migration, recovery, and Git provenance.
- **Engineering review** for independent changeset, architecture, testing, performance, and release-readiness assessment.
- **Context Doctor** for agent instructions, skill activation, memory, harness compatibility, and evidence-backed repairs.

Each skill starts with a short set of decision rules and links to deeper research only when the task needs it. The goal is less instruction, more applicable knowledge, and evidence a reviewer can check.

## Install

Requires Node.js. The default scope is the current project; add `-g` for a user-level install.

Install the complete collection for Claude Code and Codex:

```sh
npx --yes skills@1.5.22 add d4rkNinja/arcforge --skill '*' -a claude-code -a codex --copy -y
```

Install one skill:

```sh
npx --yes skills@1.5.22 add d4rkNinja/arcforge --skill system-architecture -a claude-code -a codex --copy -y
```

List the available skills without installing:

```sh
npx --yes skills@1.5.22 add d4rkNinja/arcforge --list
```

Use `-a '*'` for every agent the CLI supports, or name a specific agent. Each installed skill is self-contained: it carries its own references, examples, and relative links, so it works without a repository checkout.

## ArcForge Context Doctor

Diagnose your agent. Repair its context. Prove the improvement.

```sh
npx --yes skills@1.5.22 add d4rkNinja/arcforge --skill context-doctor -a claude-code -a codex --copy -y
```

Ask: “Use context-doctor. Audit my entire coding environment.” It defaults to the current project and read-only configuration inspection. It can prepare authorized repairs and verify them against a recoverable baseline.

> **Detailed offline report.** See what was inspected, what changed, and what still needs verification. The report includes a file inventory, findings with supporting evidence, context footprint estimates, and a repair ledger with diffs and rollback notes. When a verified comparison is available, it shows before-and-after results and separates observed health, evidence coverage, and behavioral results. [See the complete example report](skills/context-doctor/examples/example.md).

The optional local tooling uses Node.js 22.18+ with no runtime dependencies. See the [diagnostic workflow](skills/context-doctor/examples/workflow.md) and [report commands](skills/context-doctor/references/report-generation.md).

## Available skills

| Skill | Use it for | Documentation |
| --- | --- | --- |
| `system-architecture` | Service and module boundaries, distributed ownership, capacity, availability, multi-region topology, incremental decomposition | [SKILL.md](skills/system-architecture/SKILL.md) |
| `backend-engineering` | API and data contracts, transactions, concurrency, idempotency, queues, outbox, caching, files, search, overload | [SKILL.md](skills/backend-engineering/SKILL.md) |
| `security-engineering` | Identity, authentication, authorization, tenant isolation, cryptography, secrets, privacy, abuse, audit | [SKILL.md](skills/security-engineering/SKILL.md) |
| `ai-engineering` | LLM features, RAG, memory, context engineering, agents, tools and MCP, model routing, AI evaluation | [SKILL.md](skills/ai-engineering/SKILL.md) |
| `production-engineering` | Runtime lifecycle, infrastructure and delivery, CI/CD, observability, incidents, backup and recovery, migrations, Git | [SKILL.md](skills/production-engineering/SKILL.md) |
| `engineering-review` | Pull requests, design review, testing and performance evidence, security review, release readiness | [SKILL.md](skills/engineering-review/SKILL.md) |
| `context-doctor` | Agent environment diagnostics, configuration repairs, and before/after verification | [SKILL.md](skills/context-doctor/SKILL.md) |

## How it works

1. You describe an engineering problem.
2. The agent selects the skill or skills whose activation description matches the work.
3. The skill's entrypoint supplies the critical principles and a direct map of relevant research.
4. The agent opens only the references, papers, examples, or rubrics needed for that decision.
5. Claims are checked against tests, measurements, or an explicit statement of what evidence is missing.

No custom router, external knowledge service, or mandatory multi-skill orchestration is required. Cross-domain work naturally activates more than one skill, and each keeps its own authority boundary.

## Usage examples

- "Design a multi-tenant SaaS architecture for a CRM with strict tenant isolation."
- "Prevent overselling in a high-concurrency inventory reservation service."
- "Review this credential-encryption and secret-isolation design."
- "Design an authorization-aware RAG pipeline with citations and deletion propagation."
- "Plan a backward-compatible database migration for renaming a column under live traffic."
- "Review this pull request for correctness, security, migration risk, and release readiness."

## Engineering knowledge

ArcForge bundles a canonical engineering corpus of **147 research papers**, **1,901 subtopics**, and **942,409 paper words**, organized into primitives, systems, and cross-cutting concerns. The [source catalog](backend-engineering-knowledge-base/SOURCES.md) records **162 registered sources** with their provenance, and the [knowledge graph](backend-engineering-knowledge-base/ONTOLOGY.md) tracks **1,776 implementation relationships** between papers.

Skills provide selective access to that corpus, not a replacement for it:

- Focused references interpret how several papers interact for one engineering decision.
- Canonical papers are copied into each skill where they are materially relevant, with generated pointers to papers owned elsewhere.
- Examples are minimal, runnable, and documented with assumptions and limits.
- Rubrics connect review criteria to canonical obligations and structured critical rules.

Progressive disclosure keeps this practical: the entrypoint is small, a task-oriented knowledge map comes next, and the full research is opened only when a specific decision requires it.

## Compatibility and evidence

The Skills CLI format is the compatibility boundary: any runtime that implements the Agent Skills specification can discover and load these packages. In this repository's checks, Skills CLI 1.5.22 discovered the portable skills and copied them successfully for Claude Code and Codex on Windows. Other agents supported by the CLI are documented by the CLI but were not exercised here.

Behavioral evaluation is described in the [evaluation protocol](evals/README.md), with historical result snapshots kept under `evals/results/`. Static integrity, executable examples, installation checks, and model behavior are separate claims; a historical result is not proof of the current architecture.

## Documentation

- [Skill directory](docs/skills/README.md)
- [Research and standards](docs/research-and-standards.md)
- [Canonical knowledge base](backend-engineering-knowledge-base/README.md)
- [Structured critical rules](backend-engineering-knowledge-base/rules/README.md)
- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)

## License

[MIT](LICENSE)
