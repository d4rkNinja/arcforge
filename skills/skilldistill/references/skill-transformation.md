# Skill transformation

Transform verified knowledge into decisions an agent can execute independently. A source summary is evidence, not the deliverable.

## Extract the capability model

For each coherent capability, identify:

| Element | Question answered |
| --- | --- |
| Purpose and outcomes | What useful result does the skill produce, and what is out of scope? |
| Activation and exclusions | Which user requests should activate it, and which neighboring requests should not? |
| Prerequisites | What access, tools, runtime, versions, inputs, permissions, and dependencies are required? |
| Workflow | What ordered actions turn inputs into the outcome? |
| Decisions | Which conditions select between approaches, and what evidence drives each choice? |
| Patterns and examples | What reusable implementation shapes and concrete examples demonstrate correct use? |
| Failure behavior | What errors, fallbacks, retries, rollback, and safe degraded modes apply? |
| Boundaries | Which edge cases, limitations, compatibility constraints, and unsafe uses matter? |
| Acceptance | What observable checks prove the workflow succeeded? |
| Provenance | Which source locations support each material instruction? |

Do not promote a technique into a universal rule when the source demonstrates only one context. State the scope and assumptions. Separate required constraints from preferences and optional optimizations.

## Convert knowledge into instructions

For each important claim:

1. State the actionable rule or decision in original wording.
2. Attach its applicability, version, and source locator.
3. Mark verification status: source-derived, independently verified, agent recommendation, or unknown.
4. Add a concrete check or expected outcome where possible.
5. Preserve exceptions and failure conditions. Avoid copying source prose or code wholesale.

Prefer this shape:

> When [condition and evidence], do [action] using [pattern]. Verify [observable result]. If [failure], use [fallback] or stop for [decision].

Replace vague advice such as “handle errors well” with specific failure classes, safe responses, and acceptance evidence. Do not invent APIs, parameters, commands, citations, or behavior the source and verification do not support.

## Split or combine

Recommend separate skills when techniques have different activation intents, prerequisites, owners, outputs, or risk boundaries. Keep one skill when the parts are sequential steps of one capability and share the same outcome.

For a multi-skill proposal, give each candidate its own purpose, sources, name, scope, and overlap check. Tell the user about valuable material intentionally excluded from the selected scope. Never silently discard it or create a monolith to avoid a decision.

## Progressive disclosure

- Keep activation, core invariants, workflow, decisions, output, and stop conditions in `SKILL.md`.
- Move long extraction matrices, detailed patterns, large examples, and edge-case catalogs to direct references.
- Add a script only when deterministic behavior materially improves reliability, and document its command, inputs, outputs, side effects, and dependencies.
- Add assets only for reusable forms, templates, or output resources that the skill actually uses.
- Link every supporting file from the entrypoint with a clear reason to read it. Avoid mandatory cross-skill routing chains.
- Prefer the runtime's native capabilities. Optional runtime-specific metadata must remain isolated and documented.

## Independence and reuse

The generated skill should contain enough operational knowledge to perform routine execution without reopening every source. Keep citations for auditability, but do not make source access a hidden prerequisite unless the task genuinely requires current information. If current sources are mandatory, say so and define offline or failure behavior.

Generalize variables, paths, environments, and examples only where evidence permits. Preserve mandatory domain invariants and security constraints even when they increase context size.
