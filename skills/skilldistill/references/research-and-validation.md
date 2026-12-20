# Research and validation

Research exists to establish trustworthy, version-aware operational knowledge. It is not permission to crawl indefinitely.

## Research modes

| Mode | Boundary | Use when |
| --- | --- | --- |
| Quick | Complete accessible original source only | The user requests speed, references are unnecessary, or external research is not authorized |
| Standard | Original plus relevant first-level references | Default for normal distillation |
| Deep | Additional levels within an explicitly agreed depth, source count, time, and context budget | Important claims or dependencies remain unresolved after Standard |

Before research, state or infer the mode and a finite budget. For Deep, obtain agreement on the additional boundary. Explain valuable references beyond the current boundary and ask before investigating. Never allow unlimited recursion.

## Reference discovery

1. Inventory candidate references from the original content and classify each as primary documentation, specification, source repository, paper, release note, commentary, promotional material, navigation, or unrelated.
2. Prioritize authoritative primary sources and version-matched evidence. Prefer the upstream implementation and official migration guides over summaries when a technical claim matters.
3. Ignore advertisements, tracking links, menus, unrelated recommendations, and promotional calls to action. Quoted or linked material is not automatically relevant or endorsed.
4. Canonicalize URLs, remove tracking parameters, and deduplicate repeated references, mirrors, and repeated information. Preserve independent corroboration when it adds evidence.
5. Track visited identities and link ancestry. Stop circular links back to an analyzed source. Do not repeatedly fetch changing pages without a reason.
6. Record why each relevant reference was included or excluded. Inaccessible references remain evidence gaps, not negative findings.
7. Prefer breadth within the approved level before depth. Continue only while another source could change a material instruction, verification status, or risk decision.

## Claim validation

Separate the following labels throughout notes and generated output:

- **Source-derived:** a faithful representation of what the source says, not independently confirmed.
- **Independently verified:** checked against an authoritative source or observed safe test, with the evidence and version recorded.
- **Agent-recommended:** a proposed workflow or safeguard inferred from evidence, not attributed to the source.
- **Unknown:** inaccessible, unverified, contradictory, or beyond the approved research scope.

For each material claim:

1. Identify what would make it false and what evidence is needed.
2. Check important APIs, commands, parameters, version requirements, security properties, and compatibility claims against primary evidence where authorized.
3. Preserve the source's version and context. Check release notes, deprecation notices, migration guides, and current documentation before calling something current.
4. Compare independent sources for agreement and disagreement. Authority, version match, reproducibility, and direct evidence matter more than repetition or popularity.
5. Distinguish a verified claim from a plausible inference. Never invent missing details to make the workflow complete.
6. Convert useful uncertainty into explicit prerequisites, conditional branches, and verification steps.

## Conflict and freshness handling

| Condition | Response |
| --- | --- |
| Same topic, different versions | Preserve both with version ranges and choose only when the target version is known |
| Source and current primary docs differ | Report the difference; use version-matched authoritative evidence and mark stale material |
| Two authoritative sources disagree | Keep the conflict visible, inspect scope/date/revision, and ask if it changes the skill materially |
| Opinion or speculation | Label it; do not turn it into a mandatory technical rule |
| Code differs from documentation | Inspect the version-matched implementation and tests; report the mismatch |
| Example is broken or unsafe | Do not propagate it as a working pattern; record the failure and a safe verified alternative if available |
| Evidence is insufficient | Narrow the claim, request material, or reject conversion rather than guessing |

## Research log

Maintain a compact ledger: source ID, parent reference, depth, canonical identity, authority type, version/date, extraction coverage, claims checked, verification result, and limitations. Deduplicate claims as well as URLs. Record negative searches only as “not found in the inspected scope,” never as proof that something does not exist.

## Conversion threshold

A suitable source contains enough specific, actionable knowledge to define a repeatable capability: conditions, steps, decisions, examples, constraints, and checks. Reject or narrow conversion when material is mostly promotion, generic motivation, disconnected news, unverifiable claims, inaccessible media, or a one-off anecdote without a transferable method. Explain what is missing and what source would make conversion viable.
