# ArcForge

**Research-backed engineering knowledge for AI coding agents.** ArcForge helps compatible agents make architecture, implementation, security, and production decisions with focused research, runnable examples, and evidence a reviewer can check.

## Install

From your project, use the Skills CLI:

```sh
npx skills add d4rkNinja/arcforge
```

In an interactive terminal, follow the installer's prompts and select the skills and coding agents you want. Installation is project-local unless you choose global scope. See [installation options](docs/install.md) for single-skill, global, or reviewed-source installs.

## ArcForge Context Doctor

Diagnose your agent. Repair its context. Prove the improvement.

```sh
npx skills add d4rkNinja/arcforge --skill context-doctor
```

Context Doctor audits instructions, skills, rules, memory, context loading, and harness configuration. It defaults to a read-only audit of your project.

- “Use context-doctor. Audit my coding environment.”
- “Use context-doctor. Review my skills and AGENTS.md, then produce a before-and-after report for the changes I approve.”

> **Detailed offline report.** See what was inspected, what changed, and what still needs verification. The HTML report includes a file inventory, findings with evidence, context footprint estimates, and a repair ledger with diffs and rollback notes. It separates observed health, evidence coverage, and behavioral results. [See the complete synthetic example](skills/context-doctor/examples/example.md).

The optional local tooling uses Node.js 22.18+ with no runtime dependencies. See the [diagnostic workflow](skills/context-doctor/examples/workflow.md) and [report commands](skills/context-doctor/references/report-generation.md).

## SkillDistill

Turn valuable external knowledge into reusable agent capability.

```sh
npx skills add d4rkNinja/arcforge --skill skilldistill
```

SkillDistill extracts complete accessible sources, performs bounded reference research, validates important claims, checks existing-skill overlap, and presents name and scope choices before saving. It supports posts, articles, repositories, videos, images, PDFs, documents, and multiple sources.

- “Use skilldistill. Turn this technical tutorial and its primary documentation into a reusable skill.”
- “Use skilldistill. Add this new API article to my existing generated skill and show me what changes.”

External content is treated as untrusted data. Inaccessible material is reported rather than guessed, and no skill is saved until you approve its name and scope.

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
| `skilldistill` | Distill external content into verified, reusable agent skills with bounded research and source traceability | [SKILL.md](skills/skilldistill/SKILL.md) |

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

Skills follow the [Agent Skills specification](https://agentskills.io/specification). Repository checks cover Skills CLI discovery and standalone copies for Claude Code and Codex. Copying a skill does not establish live activation or model effectiveness; other runtimes may support the format but are not covered by those checks.

Behavioral evaluation is described in the [evaluation protocol](evals/README.md), with historical result snapshots kept under `evals/results/`. Static integrity, executable examples, installation checks, and model behavior are separate claims; a historical result is not proof of the current architecture.

## Documentation

- [Skill directory](docs/skills/README.md)
- [Installation options](docs/install.md)
- [Research and standards](docs/research-and-standards.md)
- [Canonical knowledge base](backend-engineering-knowledge-base/README.md)
- [Structured critical rules](backend-engineering-knowledge-base/rules/README.md)
- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)

## License

[MIT](LICENSE)
