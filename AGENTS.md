# Repository Instructions for Coding Agents

## Purpose

This repository publishes research-backed portable Agent Skills for production engineering. Core behavior belongs in the portable skill format and must remain usable across compatible runtimes.

Portable skills live under `skills/*/`. Each skill must remain usable by Claude Code, Codex, and other Agent Skills-compatible runtimes without depending on a vendor-specific control plane.

## Required workflow

1. For maintenance, read the affected `SKILL.md` in full and inspect its changed resources, direct dependencies, and anything needed to check correctness and packaging. When using a skill for a normal task, load only the references relevant to that decision.
2. Add or update a runtime-neutral behavioral case before changing observable behavior, then review it with an approved target model.
3. Keep skill frontmatter valid and make the directory name equal to the frontmatter `name`.
4. Keep each primary `SKILL.md` at 500 lines or fewer; move deep material into `references/`, reusable forms into `assets/`, and worked calibration artifacts into `examples/`.
5. Preserve the exact headings `## Output Contract` and `## Stop Conditions` in each primary skill.
6. Run portable skill discovery and perform the repository review checklist before claiming completion.
7. Read full output and report any unrun agent-specific or behavioral verification honestly.

## Portable skill rules

- Use only the shared Agent Skills frontmatter fields unless a runtime-specific field is clearly optional and isolated.
- Keep portable `SKILL.md` frontmatter to `name` and `description`; place Codex UI metadata in the optional `agents/openai.yaml` file.
- Keep installation and activation compatible with the shared Agent Skills format across supported runtimes.
- Keep descriptions specific enough for implicit activation and include concrete trigger words.
- Reference supporting files with paths relative to the skill directory.
- Keep skill behavior in natural-language instructions, references, examples, and reusable Markdown assets.
- Protect secrets, tokens, personal data, and runtime state from repository content.

## Architecture content rules

- Every decision traces to a requirement, invariant, risk, or constraint.
- Every critical claim has a validation path.
- No unsafe dual writes, floating-point money, unbounded resources, implicit internal trust, gateway-only authorization, backup-without-restore claims, or active-active ambiguity.
- AI systems separate model proposals from policy, permissions, durable truth, verification, and approval.
- An AI-generated contextual score never waives a critical blocker.

## File ownership

- Whole-system boundaries, topology, capacity, and evolution: `skills/system-architecture/`
- APIs, data, transactions, messaging, caching, and backend load controls: `skills/backend-engineering/`
- Identity, permissions, tenancy, secrets, privacy, and protection: `skills/security-engineering/`
- AI models, retrieval, agents, and tool execution: `skills/ai-engineering/`
- Runtime, delivery, migrations, recovery, observability, and Git: `skills/production-engineering/`
- Independent changeset, architecture, incident, and readiness review: `skills/engineering-review/`
- Coding agent environment diagnostics, authorized repair, and before/after verification: `skills/context-doctor/`
- External knowledge extraction, verification, and approved conversion into reusable skills: `skills/skilldistill/`
- Canonical backend knowledge corpus and reference integrity: `backend-engineering-knowledge-base/`
- Repository documentation: `README.md`, `docs/`, `CONTRIBUTING.md`, and `SECURITY.md`
- Behavioral pressure cases: `evals/`

## Domain paper reference discipline

- The canonical corpus is `backend-engineering-knowledge-base/papers/`; never edit it casually.
- Skill papers and research maps are committed outputs derived from the canonical corpus. When a canonical paper changes, update its packaged copies and knowledge maps together and review byte parity and links.
- Every canonical paper has one primary skill owner. Use secondary copies only for material local dependencies, preserve ontology layers, and use small pointers for other direct links.

## Discovery

- `arcforge.catalog.yaml` and `skills.sh.json` list the active distribution. Skill descriptions own implicit activation. Task-oriented knowledge maps link to specific research without a mandatory cross-skill routing chain.

## Maintainer review

Before completion:

1. inspect every changed instruction and its linked resources;
2. run affected cases in `evals/cases.json` with the target model and retain complete outputs;
3. verify frontmatter names, required headings, line limits, and local links;
4. run `npx skills add . --list` when network access is available; and
5. report model/runtime identity, trial count, disagreements, and any verification not performed.

## Prohibited changes

- Keep runtime-specific metadata optional, isolated, and documented.
- Do not weaken behavioral cases, critical blockers, or evidence gates to make a change pass.
- Do not add undocumented broad shell, network, filesystem, SQL, cloud, or deployment authority.
- Do not claim Skills CLI discovery, agent loading, or model-based behavioral evaluation passed unless it was run in the current change and its output was inspected.
