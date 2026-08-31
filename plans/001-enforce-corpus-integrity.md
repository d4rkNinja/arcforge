# Plan 001: Enforce corpus integrity and correct validator claims

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the STOP conditions occurs, stop and report; do not
> improvise. When implementation and verification are complete, update this
> plan's row in `plans/README.md` before the final manifest regeneration.
>
> **Drift check (run first)**:
> `git diff --stat 3c27858 -- scripts/validate-repository.mjs scripts/sync-knowledge-integrity.mjs scripts/lib/knowledge-integrity.mjs scripts/tests/knowledge-integrity.test.mjs backend-engineering-knowledge-base/manifest.json backend-engineering-knowledge-base/checksums.sha256 backend-engineering-knowledge-base/README.md docs/releases/v0.4.3.md .github/workflows/validate.yml MANIFEST.sha256 plans/README.md`
>
> `git status --short -- scripts/validate-repository.mjs scripts/sync-knowledge-integrity.mjs scripts/lib/knowledge-integrity.mjs scripts/tests/knowledge-integrity.test.mjs backend-engineering-knowledge-base/manifest.json backend-engineering-knowledge-base/checksums.sha256 backend-engineering-knowledge-base/README.md docs/releases/v0.4.3.md .github/workflows/validate.yml MANIFEST.sha256 plans/README.md`
>
> If an in-scope file changed since this plan was written, compare the Current
> state excerpts with live code. A semantic mismatch is a STOP condition.
> Capture the complete `git status --short` output before editing. Preserve
> every pre-existing outside-Scope path (including the other advisory plans);
> completion permits no newly introduced or additionally modified
> outside-Scope path relative to that baseline.

## Status

- **Priority**: P1
- **Effort**: M
- **Risk**: MED
- **Depends on**: none
- **Category**: bug
- **Planned at**: commit `3c27858`, 2026-08-29

## Why this matters

The repository's root validator passes while the knowledge corpus's own
integrity artifacts are stale. A consumer can therefore receive a green CI
result and an internally false paper manifest/checksum set. The repair must do
more than refresh today’s numbers: it must make the same drift fail locally and
in CI, using cross-platform hashing semantics that reproduce the 146 currently
correct paper records.

This plan does **not** claim that canonical and portable paper bodies are
byte-identical or semantically equivalent. Portable copies are intentionally
transformed. Until a separately reviewed provenance contract exists, the
release documentation must describe the actual check: unique ownership and
portable-copy existence.

## Current state

- `scripts/validate-repository.mjs` is the only repository script. It is a
  dependency-free Node 22 CLI used by CI.
- It already defines cross-platform text hashing at lines 35–40:

  ```js
  function sha256(path) {
    const bytes = readFileSync(join(root, path));
    const canonicalBytes = bytes.includes(0)
      ? bytes
      : Buffer.from(bytes.toString("utf8").replaceAll("\r\n", "\n"));
    return createHash("sha256").update(canonicalBytes).digest("hex");
  }
  ```

- Its execution path at `scripts/validate-repository.mjs:179-184` calls only
  catalog/skill checks, paper ownership/existence, Markdown links, and root
  `MANIFEST.sha256`. It never reads
  `backend-engineering-knowledge-base/manifest.json` or
  `backend-engineering-knowledge-base/checksums.sha256`.
- `backend-engineering-knowledge-base/README.md:259-265` says reviewers must
  inspect paper counts, manifest paths/counts, and SHA-256 entries, and that
  `checksums.sha256` is an explicit reviewed set whose paths change only with
  the corresponding source.
- Paper 147's manifest record at
  `backend-engineering-knowledge-base/manifest.json:8319-8401` currently records
  `word_count: 14687`, `byte_count: 116132`, and SHA-256
  `62e8…a1059`. At the planned commit, the canonical LF-normalized paper is
  14,727 words, 116,666 bytes, and hashes to `df1c…9c4a8`.
- Read-only recomputation at the planned commit found:
  - 146 of 147 per-paper manifest records match; paper 147 does not.
  - 53 of 154 checksum entries mismatch after CRLF-to-LF normalization.
  - 58 of 154 mismatch against working-tree bytes; the five-entry difference is
    line-ending-only and is why hashing semantics must be explicit.
- `docs/releases/v0.4.3.md:34-42` claims validation catches
  “canonical-to-portable paper-copy drift,” but
  `scripts/validate-repository.mjs:108-136` checks only one owner and a portable
  filename with the numeric prefix. It does not compare content.
- Root `MANIFEST.sha256` was correct on the clean `3c27858` tree. The advisory
  plan files created after that commit are intentionally not yet represented;
  regenerate it only after all edits and the `plans/README.md` status update.

## Commands you will need

| Purpose | Command | Expected on success |
|---|---|---|
| Baseline | `node scripts/validate-repository.mjs` | On the original `3c27858` tree: exit 0 with 17 skills, 147 papers, and 557 manifest entries. With unmanifested plan files present: expected root-manifest failure only. |
| Focused tests | `node --test scripts/tests/knowledge-integrity.test.mjs` | Exit 0; all temporary-fixture tests pass. |
| Corpus check | `node scripts/sync-knowledge-integrity.mjs --check` | Exit 0 and a summary covering 147 paper records plus 154 explicit checksum paths. |
| Corpus repair | `node scripts/sync-knowledge-integrity.mjs --write` | Exit 0; only computed count/hash fields and existing checksum values change. |
| Root manifest | `node scripts/validate-repository.mjs --write-manifest` | Exit 0 and rewrites complete normalized coverage. |
| Full local validation | `node scripts/validate-repository.mjs` | Exit 0; pass summary names 17 skills and 147 uniquely owned papers. |
| Portable discovery | `npx --yes skills@1.5.22 add . --list` | When network is available: exit 0 and all 17 technical IDs are listed. |
| Diff hygiene | `git diff --check` | Exit 0, no whitespace errors. |

Do not run `npm install`; the repository intentionally has no package manifest.
Use only Node standard-library modules.

## Scope

**In scope** (the only files that may be modified or created):

- `scripts/lib/knowledge-integrity.mjs` (create)
- `scripts/sync-knowledge-integrity.mjs` (create)
- `scripts/tests/knowledge-integrity.test.mjs` (create)
- `scripts/validate-repository.mjs`
- `backend-engineering-knowledge-base/manifest.json`
- `backend-engineering-knowledge-base/checksums.sha256`
- `backend-engineering-knowledge-base/README.md` (only hashing semantics)
- `docs/releases/v0.4.3.md` (only an explicit validator-coverage correction)
- `.github/workflows/validate.yml` (only the focused standard-library test step)
- `MANIFEST.sha256`
- `plans/README.md` (status only)

**Out of scope**:

- Every canonical paper body under
  `backend-engineering-knowledge-base/papers/`.
- Every portable paper body under `skills/*/references/papers/`.
- `arcforge.catalog.yaml`, routing maps, primary `SKILL.md` files, evaluation
  cases/results, rule registries, source metadata, or knowledge-graph content.
- A claim of semantic canonical-to-portable parity. Do not add a hash ledger
  and call it semantic review.
- Dependencies, formatting churn, release publication, tags, commits, pushes,
  or pull requests.

## Git workflow

- Suggested branch: `codex/plan-001-corpus-integrity`.
- The observed repository style uses concise sentence-case commits, for example
  `Improve routing and repository validation`. If commits are requested, use
  logical messages such as `Enforce corpus integrity metadata`.
- Do not commit, push, tag, publish, or open a pull request unless the operator
  explicitly requests that action.

## Steps

### Step 1: Add failing characterization tests before validator behavior

Create `scripts/tests/knowledge-integrity.test.mjs` with `node:test` and
`node:assert/strict`. Tests must use temporary directories under
`node:os.tmpdir()` and clean them in `finally`/test teardown; never mutate the
repository fixture.

Cover at least these behaviors:

1. CRLF and LF text hash identically; a byte buffer containing NUL is hashed
   without text normalization.
2. A correct paper record passes path, normalized byte count, word count, and
   SHA checks.
3. A changed paper makes each stale computed field fail with a path-specific
   message.
4. The checksum parser preserves the explicit path list and order; `--write`
   semantics update hashes but neither add nor remove paths.
5. Missing paths, duplicate checksum paths, unsafe paths outside the repository,
   and malformed SHA lines fail.
6. Manifest paper numbers are exactly the contiguous set 1 through 147, each
   path is unique and remains below
   `backend-engineering-knowledge-base/papers/`, and no canonical paper file is
   omitted or represented twice.
7. Check mode is non-mutating.

Put pure functions behind the planned
`scripts/lib/knowledge-integrity.mjs` interface even if the module is initially
absent, so the characterization test fails for the missing implementation rather
than modifying live artifacts.

**Verify**:
`node --test scripts/tests/knowledge-integrity.test.mjs`
→ non-zero before Step 2 for the expected missing/incorrect behavior. Inspect
the failure and confirm it is the intended characterization failure, not syntax
or fixture setup. Record the short failure summary; do not weaken the test.

### Step 2: Implement one cross-platform integrity library and CLI

Create `scripts/lib/knowledge-integrity.mjs` with pure, exported helpers and
create `scripts/sync-knowledge-integrity.mjs` as a thin CLI. Match the existing
double-quote, semicolon, two-space-indent style in
`scripts/validate-repository.mjs`.

Required behavior:

- Treat a file containing NUL as binary and hash raw bytes. Otherwise normalize
  CRLF to LF before SHA-256 and normalized byte-count calculation, matching the
  existing root-manifest convention.
- Derive paper paths exclusively from existing `manifest.json` entries. Reject
  absolute paths, `..` traversal, missing files, duplicate paper numbers/paths,
  and paths outside `backend-engineering-knowledge-base/`.
- Recompute `word_count`, `byte_count`, and `sha256` for every paper entry.
  Define word count exactly as
  `normalizedText.trim() === "" ? 0 : normalizedText.trim().split(/\s+/u).length`.
  At `3c27858` this reproduces 146 records exactly and differs only for stale
  paper 147 (recorded 14,687; computed 14,727). Define `byte_count` as the byte
  length of the same LF-normalized UTF-8 buffer used for text SHA-256. Re-run the
  146-record characterization before any write; if it does not reproduce, STOP
  rather than selecting another tokenizer or rewriting unrelated records.
- Require manifest paper IDs to be exactly 1–147 with no gaps/duplicates. Every
  manifest path must be a unique relative path below `papers/`, and the set
  must exactly cover the 147 canonical Markdown papers on disk. Extra, missing,
  escaping, or non-paper paths fail.
- Preserve every non-computed manifest field and ordering. `--write` may update
  only paper computed fields and documented aggregate fields whose formula is
  unambiguous and reproduced by the current 146-record baseline.
- Parse the current `checksums.sha256` path list as the explicit reviewed set.
  `--write` updates the SHA for each existing path without changing membership
  or order. A source path may be added/removed only in the same change as that
  source and is outside this repair.
- Default or `--check` mode performs no writes and returns all detected failures
  in one run. `--write` is the only mutating mode. Unknown arguments fail.
- Error output must name repository-relative paths without exposing file
  contents.

Document the LF-normalized text-hash and normalized-byte-count convention in
`backend-engineering-knowledge-base/README.md` adjacent to the manual integrity
review section.

**Verify**:
`node --test scripts/tests/knowledge-integrity.test.mjs`
→ exit 0, all tests pass.

### Step 3: Wire corpus checks into the repository validator

Import the shared library into `scripts/validate-repository.mjs` and call the
non-mutating corpus check on every normal validation run. Preserve the current
failure accumulator so corpus failures appear with other repository failures in
one report. Do not overload `--write-manifest` to repair corpus metadata;
operators must use the explicit sync CLI.

Extend the final success summary to state that corpus manifest and checksum
metadata were checked. Add the focused test command immediately before the
validator step in `.github/workflows/validate.yml`.

**Verify before repairing data**:
`node scripts/validate-repository.mjs`
→ non-zero with corpus-specific failures including paper 147 and stale checksum
paths (plus the expected root-manifest failure if advisory plan files remain
unmanifested). It must not report a JavaScript exception.

### Step 4: Repair only computed corpus artifacts

Run:

`node scripts/sync-knowledge-integrity.mjs --write`

Inspect the complete diff. Paper 147 must become 14,727 words and 116,666
normalized bytes with the recomputed full SHA. Other manifest entry changes are
not expected unless they are aggregate fields proven to be derived from all
paper records. `checksums.sha256` may change hash tokens but not its 154-path
membership or order.

If more than computed fields/hashes change, revert only the generated repair
changes using a non-destructive patch and STOP; do not rewrite corpus metadata
by guesswork.

**Verify**:
`node scripts/sync-knowledge-integrity.mjs --check`
→ exit 0 with 147 paper records and 154 explicit checksum paths checked.

### Step 5: Correct the published validator guarantee

In `docs/releases/v0.4.3.md`, replace or explicitly correct the unsupported
“canonical-to-portable paper-copy drift” claim. State precisely that v0.4.3
checks unique catalog ownership and portable-copy existence. Also state that it
does not establish semantic equality between transformed canonical and portable
papers. Do not rewrite unrelated release history or claim the new corpus check
was part of the original tagged artifact.

**Verify**:
`rg -n "canonical-to-portable|portable-copy|semantic" docs/releases/v0.4.3.md`
→ output contains the accurate limitation and no unqualified parity claim.

### Step 6: Run all gates, then finalize status and the root manifest

Keep Plan 001 `IN PROGRESS` while running, in this order:

1. `node --test scripts/tests/knowledge-integrity.test.mjs`
2. `node scripts/sync-knowledge-integrity.mjs --check`
3. `node scripts/validate-repository.mjs --write-manifest`
4. `node scripts/validate-repository.mjs`
5. `git diff --check`
6. `npx --yes skills@1.5.22 add . --list` when network is available

Read the full output of every command. If Skills CLI discovery cannot run,
record it as unrun with the exact environmental reason; do not call it passed.
Only after every required available gate passes, update Plan 001's row in
`plans/README.md` to `DONE`, regenerate `MANIFEST.sha256`, and rerun the
repository validator plus `git diff --check`. If either post-status check
fails, restore the row to `IN PROGRESS` and report the failure; never leave a
failed plan marked `DONE`.

## Test plan

- `scripts/tests/knowledge-integrity.test.mjs` covers normalization, binary
  hashing, manifest field drift, explicit checksum-set preservation, malformed
  records, path containment, duplicate records, and non-mutating check mode.
- The live-repository check proves all 147 manifest records and all 154 explicit
  checksum entries match current canonical content.
- The existing repository validator remains the integration gate and CI runs
  both the focused test and live check.
- No behavioral model evaluation is required: this plan changes repository
  validation and computed metadata, not portable skill instructions.

## Done criteria

All conditions must hold:

- [ ] The focused Node test exits 0 with all cases passing.
- [ ] `sync-knowledge-integrity.mjs --check` exits 0 and reports 147/154 checks.
- [ ] Paper 147's computed manifest fields match its canonical normalized bytes.
- [ ] Manifest IDs are exactly 1–147 and paths exactly cover the canonical paper
      files once each under `papers/`.
- [ ] `checksums.sha256` retains exactly its prior 154 paths and order.
- [ ] A temporary-fixture source change makes the integrity test fail without
      modifying live files.
- [ ] CI runs the focused test before full repository validation.
- [ ] Release documentation no longer overstates canonical/portable parity.
- [ ] `node scripts/validate-repository.mjs` exits 0 after manifest regeneration.
- [ ] `git diff --check` exits 0.
- [ ] Relative to the captured pre-step `git status --short` baseline, the
      plan introduced or additionally modified no path outside Scope; all
      pre-existing advisory plan files remain preserved.
- [ ] Skills CLI discovery is either observed passing in this change or reported
      honestly as unrun; it is never inferred from prior CI.
- [ ] Plan 001 is marked `DONE` and the final hash of `plans/README.md` is in
      `MANIFEST.sha256`.

## STOP conditions

Stop and report without improvising if:

- Live in-scope content differs semantically from the Current state excerpts.
- One deterministic word/byte/hash algorithm does not reproduce all 146
  currently correct paper records before repair.
- Repair would alter paper bodies, portable copies, explicit checksum-set
  membership, or non-computed paper metadata.
- The manifest aggregate formulas cannot be derived unambiguously from existing
  correct records and documentation.
- The change would need a dependency, package manifest, or network access.
- A focused or full validator check still fails after two bounded fix attempts.
- Any output contains a credential or personal data; stop, redact it from the
  report, and handle it under repository security policy.

## Maintenance notes

- Any future canonical paper edit must update/check both corpus integrity
  artifacts in the same change.
- Root `MANIFEST.sha256` and corpus checksums have different membership
  contracts. Do not merge them: the root manifest is exhaustive repository
  coverage; the corpus checksum file is an explicit reviewed set.
- Hash agreement only proves exact content identity under a documented
  normalization. It does not prove semantic correctness.
- A future canonical-to-portable provenance plan should record an explicit
  review acknowledgment or generated transformation contract. Do not substitute
  raw hash equality for that design.
