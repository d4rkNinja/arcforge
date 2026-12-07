# Instruction audit

Map root, nested and task-specific instructions to applicability and owning runtime. Compare effective instructions for a concrete file and task, not all files concatenated. Establish what replaces, composes, shadows or never loads. Record legitimate scope differences separately from conflicts. If precedence cannot be proved, report ambiguity rather than selecting a winner.

Tag excerpts as engineering invariant, security restriction, project fact, user preference, runtime requirement, repeated workflow, domain knowledge, operation, deterministic check, generic advice, duplicate, contradiction, obsolete command or unnecessary restriction. Inspect custom agents and authorized memory too. Trace required checks, test commands and security enforcement to the actual owner. Inspect whether broad tool grants are hidden in prose; prose is not an enforcement boundary.

Before restructuring, classify each material obligation and freeze its scope, normative strength, conditions and rationale in the [preservation ledger](instruction-preservation.md). Discuss conflicting obligations instead of choosing by convenience.

A finding has ID, severity, path and exact line(s), runtime and scope, safe evidence, impact, corrective action and uncertainty. Look for stale tooling, repeated architecture, needless always-on checklists, arbitrary output constraints and contradictory conventions. A repeated line or a long file is a lead, not a defect. Check authentic build commands against code or version docs, without executing an unknown command.

Register actual precedence, consistency and duplicate observations in the [diagnostic registry](diagnostic-execution.md). Exact text duplication is a lead, not proof of identical applicability.
