# Worked diagnostic workflow

**Audit.** In a disposable project, inventory `AGENTS.md` and `skills/api-guide/SKILL.md`. If the latter links to a missing file, report its exact line and mark only the affected structural criterion as failed. Use the active harness's own discovery evidence before calling the skill undiscoverable. Keep behavior UNKNOWN without trials. Leave configuration untouched and save the requested report.

**Repair.** Suppose the missing guide was moved to `references/api.md` and the working instruction file has unrelated dirty edits. Capture the actual bytes and hash, confirm the changed link is the only intended edit, preserve a private copy and check for concurrent changes. Record the old issue, new path, checks and rollback. Compare the new scan against the captured baseline. A passing link probe verifies a reachable target, not better agent behavior.

**Evaluation.** Run matched tasks with and without that repair if a target model is authorized. Include an implicit API task, an ordinary unrelated coding task, a malformed request and a tenant-boundary case. Check activation evidence and end states; preserve original graders. If a held-out security check regresses, do not recommend adoption. If no model is available, report that the link repair is structurally verified and effectiveness is unknown.

The [complete synthetic HTML example](example.md) includes both snapshots and intentionally leaves behavioral evaluation unknown.
