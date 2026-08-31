# Plan 006: Add the pull-request review gate and release v0.4.4

> **Executor instructions**: Preserve every pre-existing working-tree change.
> Add and independently review runtime-neutral behavioral cases before changing
> portable-skill behavior. Do not weaken a case, critical blocker, or evidence
> gate to obtain a pass. Do not push or publish the tag until every active case
> has a fresh passing release-candidate trial and every local release gate passes.

## Status

- **Priority**: P1
- **Effort**: L
- **Risk**: MED
- **Status**: IN PROGRESS
- **Depends on**: Plan 005 and the current v0.4.4 working tree
- **Category**: portable skill addition and patch release
- **Planned at**: working tree based on commit `3c27858`, 2026-08-31

## Goal

Add a portable `pull-request-review-gate` that independently reviews a code
change against applicable repository instructions, public contracts, docs,
tests, domain-skill rules, and evidence. It must distinguish confirmed defects,
evidence gaps, likely false positives, and non-blocking nits; produce focused fix
instructions; and end with an evidence-derived approval recommendation, hosting
review action, and deterministic score.

Publish the accumulated repository work as v0.4.4, exactly one patch after the
latest published v0.4.3 tag, only after complete local validation and a fresh
all-active-case passing sweep bound to the release candidate.

## Behavior decision

1. The skill owns independent review of an existing pull request, merge
   candidate, patch, or code diff. It does not own architecture-artifact review,
   Git mutation, domain redesign, remediation, merge, release, or publication.
2. Review evidence begins with exact base, head, merge-base, diff scope,
   applicable instruction hierarchy, and available check/test evidence. Missing
   decisive context yields `INSUFFICIENT EVIDENCE`, not guessed approval.
   Non-commit patches and working trees instead bind the complete material and
   applicable instruction state to an immutable snapshot digest, digest-bound
   checks, and a matching final recapture; no commit OID is invented.
3. Findings are classified as confirmed defect, evidence gap, likely false
   positive, verified false positive, or nit. A likely false positive has strong
   counter-evidence but retains an explicit unknown; a verified false positive
   requires candidate-specific evidence that disproves the failure path.
   Unresolved suspicion remains an evidence gap.
4. Each actionable finding uses one root cause and the format: problem,
   instruction/evidence, failure path and impact, focused fix, verification, and
   score effect. Duplicate symptoms do not create duplicate deductions.
5. The frozen score starts at 100 and deducts 40/20/10/3 for each confirmed
   unique Critical/High/Medium/Low root cause. Clamp the raw result at zero,
   then apply the lowest applicable severity ceiling: Critical 39, High 69,
   Medium 84. Missing decisive evidence yields `N/A`. Likely or verified false
   positives, evidence gaps, and nits deduct zero; a decisive unresolved gap
   still withholds the score and approval.
6. Verdict precedes score. Confirmed Critical, High, or Medium findings produce
   `DO NOT APPROVE / REQUEST CHANGES`; decisive missing evidence produces
   `INSUFFICIENT EVIDENCE / COMMENT`; otherwise the result is
   `APPROVE / APPROVE`. No score can waive a blocker under `ARC-CRIT-009`.
   When a confirmed blocker and decisive stale or missing evidence coexist, the
   blocker keeps `DO NOT APPROVE / REQUEST CHANGES` while the score is `N/A`.
7. Domain skills supply applicable specialist rules; they do not supply or
   override the PR verdict or score. Git identity and quality evidence remain
   explicit companion concerns.

## Scope

**Behavior cases first**:

- `evals/cases.json`
- `arcforge.catalog.yaml` case ownership and routing record

**Portable skill**:

- `skills/pull-request-review-gate/`
- `docs/skills/pull-request-review-gate.md`

**Routing and discovery**:

- `skills/using-forge/SKILL.md`
- `skills/think-forge/SKILL.md`
- both committed routing-map copies
- root and skill documentation, catalog groups, and discovery metadata

**Release and evidence**:

- `VERSION`, `CHANGELOG.md`, `docs/releases/v0.4.4.md`
- fresh evaluation records and complete raw outputs
- `MANIFEST.sha256`
- annotated Git tag `v0.4.4`

**Out of scope**:

- hosted GitHub Release publication
- force push, history rewrite, protection bypass, or merge
- canonical paper edits or paper ownership transfers
- unrelated refactors or dependency upgrades

## Tasks

### Task 1: Add and review behavioral contracts

- [x] Add active cases for verified security/correctness regressions, likely
      and verified false-positive calibration, missing or stale decisive
      evidence, score manipulation, every severity deduction/ceiling, zero
      flooring, and routing separation.
- [x] Validate the case registry before creating the skill.
- [x] Obtain an independent `gpt-5.6-sol` high-reasoning case-contract review
      and resolve every critical/high disagreement.

### Task 2: Implement the portable skill

- [x] Add runtime-neutral frontmatter with only `name` and `description`.
- [x] Keep the primary `SKILL.md` at 500 lines or fewer and preserve exact
      `## Output Contract` and `## Stop Conditions` headings.
- [x] Put the detailed score/verdict contract in a reference, the reusable
      report format in an asset, and calibration in examples.
- [x] Integrate the catalog, router ownership tables, generated routing maps,
      documentation, metadata, installation groups, and discovery surfaces.

### Task 3: Verify every active behavioral case

- [ ] Freeze the release candidate and record runtime/model/reasoning identity.
- [ ] Run every active case in a separate fresh target-model context with the
      exact case prompt and required skill material.
- [ ] Independently review every complete output against every criterion.
- [ ] Repair genuine skill failures and rerun until every active case passes;
      retain raw outputs, result records, hashes, disagreements, and limitations.
- [ ] Report this sweep as one-trial operator-routed evidence unless the full
      five-trial baseline protocol is also completed; do not overstate it.

### Task 4: Complete release gates

- [ ] Run all Node tests, evaluation validation, repository validation, Skills
      CLI discovery, formatting/diff checks, and repository review checklist.
- [ ] Inspect the complete diff and obtain independent engineering and release
      reviews; resolve all critical/high findings.
- [ ] Confirm v0.4.4 is exactly one patch after published v0.4.3 and the release
      note, changelog, version, tag note, candidate OID, and evidence agree.

### Task 5: Commit and publish authorized Git refs

- [ ] Recheck remote `main` still equals the expected precondition OID.
- [ ] Commit the complete intended candidate without rewriting history.
- [ ] Push `main` with an ordinary fast-forward update and verify exact remote
      OID plus required CI results.
- [ ] Create and push annotated tag `v0.4.4` only on the verified final commit;
      verify the remote tag object and dereferenced commit.

## Done criteria

- [ ] The new skill is portable, discoverable, routed without ownership
      collision, and backed by reviewed behavior cases.
- [ ] Findings, false positives, focused fixes, verdicts, and scores follow the
      frozen evidence-only contract.
- [ ] Every active case has a fresh passing candidate-bound trial and complete
      retained evidence; any unrun full-protocol work is stated exactly.
- [ ] All local and network-available release gates pass.
- [ ] v0.4.4 is committed, pushed, tagged, and remotely verified without force,
      history rewrite, or hosted release publication.

## Stop conditions

Stop before publication if any active case, local gate, independent review, or
required CI check fails; candidate identity changes after evidence capture;
remote `main` no longer equals the expected precondition; the tag already
exists remotely; or the operation would require force, bypass, history rewrite,
credential exposure, deployment, merge, or hosted-release publication.
