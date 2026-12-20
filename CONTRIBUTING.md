# Contributing

1. Describe the observed failure, missing engineering case, or source update.
2. Read the affected skill and research. Add or update a runtime-neutral case before changing behavior and review the case with an approved target model.
3. Make the focused change. For paper changes, update the canonical record, manifest and provenance together. Regenerate packaged copies and review their meaning. Keep paper edits separate from changes to the task-oriented ownership map.
4. Check the repository and retain the complete evaluation outputs for approved model trials. Report the runtime, model, trial counts, disagreements, and unrun checks.

## Maintainer checks

```sh
sha256sum -c MANIFEST.sha256
node .github/validate.mjs
npx skills add . --list
```

Run `node --test skills/context-doctor/tests/context-doctor.test.mjs` for Context Doctor. Regenerate its HTML example with `node skills/context-doctor/tests/demo.mjs --write` after template or rendering changes. Run `node --test skills/skilldistill/scripts/validate-skill.test.mjs` for SkillDistill. Stage newly added paths before running `node .github/validate.mjs --write-manifest` to refresh the tracked-file checksums. Review and stage the manifest before committing.

Also run every executable example with its documented command and validate standalone copy installation for Claude Code and Codex outside the repository.

Canonical papers live in `backend-engineering-knowledge-base/papers/` and are the source of record. Each skill packages the papers it needs plus small pointers to direct neighbors owned elsewhere. When a canonical paper changes, update `manifest.json`, `knowledge-graph.json`, `checksums.sha256`, and `MANIFEST.sha256`, then refresh every packaged copy and knowledge map that references it. Review byte parity and links; never edit packaged copies independently.

Use [the evaluation protocol](evals/README.md) for baseline, named-skill, and independent review trials. Static integrity, installation, and observed agent behavior support separate claims.
