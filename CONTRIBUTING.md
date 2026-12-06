# Contributing

1. Describe the observed failure, missing engineering case, or source update.
2. Read the affected skill and research. Add or update a runtime-neutral case before changing behavior and review the case with an approved target model.
3. Make the focused change. For paper changes, update the canonical record, manifest and provenance together. Regenerate packaged copies and review their meaning. Keep paper edits separate from changes to the task-oriented ownership map.
4. Check the repository and retain the complete evaluation outputs for approved model trials. Report the runtime, model, trial counts, disagreements, and unrun checks.

## Maintainer checks

```sh
npm ci
npm run research:generate
npm run validate
npm test
npx --yes skills@1.5.22 add . --list
```

Use Node.js 22 or newer for the maintenance checks. The installed skills have no dependency on the maintainer scripts. Test any changed example using its documented command.

[research/ownership.json](research/ownership.json) assigns each paper one primary owner and optional local secondary use. The generator reads the canonical manifest to build skill maps and exact paper copies. Unbundled direct neighbors receive small ownership pointers. Edit canonical sources and ownership metadata directly, and treat the generated tree as output. For a coverage report, run `node scripts/research.mjs --coverage <output-path>`.

Validate standalone copy installation for Claude Code and Codex outside the repository. Use [the evaluation protocol](evals/README.md) for baseline, named-skill, and independent review trials. Static integrity, installation, and observed agent behavior support separate claims.
