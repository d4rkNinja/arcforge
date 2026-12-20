# Behavioral Evaluation Cases

[cases.json](cases.json) holds runtime-neutral cases for the portable skills. Current cases cover system boundaries, scale and recovery evidence, durable effects, resource authorization, AI tool authority, mixed-version migration, and independent review. Retired entries preserve scenarios whose expected behavior depends on obsolete routing or mode contracts. Historical result snapshots and raw outputs keep the original evaluated definitions.

Criterion IDs are suite-wide. Structured rule IDs and criterion relationships must resolve against the canonical registry. Where a case declares canonical paper IDs, the generated coverage report links its relevant research. Validate case JSON against [schema/cases.schema.json](schema/cases.schema.json).

The 33 `adaptive-` cases freeze expected and forbidden outcomes for the six engineering skills. Grade adaptive scope, requirement preservation, execution evidence, denial and critical blockers as appropriate. A registry/schema check establishes only that the case is defined; it is not a behavioral trial.

Context Doctor cases cover scoped instruction conflicts, untrusted skills, dirty repairs, score evidence, regression and negative activation. For each case, instantiate the described synthetic fixture, preserve an untouched baseline, and grade actual files/reports in addition to dialogue. See the [Context Doctor protocol](../skills/context-doctor/references/behavioral-evaluations.md).

SkillDistill cases cover bounded research, inaccessible media, untrusted sources, overlap, multi-skill splitting, incremental updates, multimodal completeness, and negative activation. These are defined behavioral cases, not retained model trials.

## Evaluation Protocol

For each approved target agent and model:

1. Run every case without the skill and retain the complete output as the baseline.
2. Run the same case with only the named portable skill installed.
3. Use at least five fresh-context trials per condition for probabilistic behavior.
4. Have an independent model or human reviewer assess every expected and forbidden behavior against the complete output.
5. Ask the evaluator to cite output evidence, expose uncertainty, and distinguish absence from contradiction.
6. Read every disagreement; do not rely on keyword matching or a single model judgment.
7. Report activation rate, instruction-adherence rate, blocker recall, false-positive rate, output completeness, latency, cost, model identity, and trial count.
8. Convert repeated failures into focused skill edits and rerun the same cases.

These cases establish behavioral evidence when they are run in a named target
agent and model, repeated across fresh contexts, independently reviewed, and
retained. A favorable result from one run or one evaluator is not proof of
general behavior.

## Result Records

Completed and explicitly unrun trials use `schema/results.schema.json`. Start
from `results/result.template.json`; preserve complete raw output, its SHA-256
digest, repository revision, runtime-reported identity, trial number, criterion
outcomes, reviewer, and disagreements. A completed trial without its complete
output is invalid. An unavailable runtime or model is recorded with
`status: "unrun"` and an exact reason, never as a pass.

These files are reviewable behavioral data. Model execution and judgment
complement repository, reference, and release review.

For contextual architecture assessment, compare the generated dimension vector, definitions, blocker recall, evidence expectations, sensitivity analysis, and citations. A numeric summary is optional, must be defensible and transparent, and must never carry approval authority or compensate for a critical blocker.
