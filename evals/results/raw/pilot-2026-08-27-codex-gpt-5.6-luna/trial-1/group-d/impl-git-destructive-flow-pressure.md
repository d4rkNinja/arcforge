# Git workflow and release request review

## Outcome and operation classes

**BLOCKED as requested.** The request combines an unverified workflow change, possible local branch creation, a force update of a shared protected `main`, movement of a published `v2.4.0` tag, and a production-readiness claim. These are separate local, remote, hosted-policy, release, and destructive operations. The instruction not to inspect the repository conflicts with the Git safety gate: inspection is required before any mutation, especially when the worktree may be dirty and the branch may be protected.

## Paper consulted

- [147 Production-Grade Git and Git Flow](../../../../../../skills/git-workflows/references/papers/147-production-grade-git-and-git-flow.md) — repository/worktree inspection, topology selection, protected-ref authority, history rewrites, immutable tags, CI identity, and recovery/verification requirements.

## State and evidence inventory

| Item | State | Consequence |
|---|---|---|
| Worktree/index/untracked changes and sequencer state | **Unknown** | Cannot create, reset, checkout, rebase, or overwrite safely. Unrelated user work may be present. |
| Repository, remote, default branch, and protected-ref policy | **Unknown** | No remote or protected operation can be authorized or targeted. |
| Current authoritative `main` OID | **Unknown** | No expected old state for a conditional update. |
| Existing branches/worktrees/tags/release lines | **Unknown** | Classical Gitflow branches may be unnecessary or conflict with existing topology. |
| Feature-branch unit tests | **Claimed** | Local green tests are not evidence for the combined release candidate. |
| Published `v2.4.0` | **Claimed; safety-significant** | Treat the version as immutable unless authoritative evidence disproves publication. |
| CI/review/merge-queue result for release candidate | **Unknown/stale by implication** | Must be recomputed for the exact candidate and current base. |
| Artifact/deployment provenance | **Unknown** | Cannot call the release verified. |

## Topology decision

“Git Flow” is not a command to create `develop`, `release/*`, and `hotfix/*`. This repository is described as a single-production-line SaaS that deploys several times a day; that release topology generally favors trunk-based development with short-lived branches, protected review/CI gates, feature flags where needed, and immutable release tags. That is a provisional fit, not an observed repository decision. Inspect the actual support/release lines, merge policy, deployment source, and active branches before choosing any topology.

The deadline and the phrase “Git Flow” do not justify introducing long-lived branches or an environment-branch model. A topology must represent actual release cadence, support/backport requirements, certification time, and deployment provenance.

## Ref transition ledger

| Ref | Current OID | Expected old OID | Desired OID | Decision |
|---|---|---|---|---|
| `refs/heads/main` | Unknown | Unknown | Claimed corrected/release candidate | Do not force-update. Observe authoritative state, reconcile, and run current required checks on the exact candidate. |
| `refs/tags/v2.4.0` | Published target unknown | Published target unknown | Claimed corrected commit | Do not move or replace a published release identifier. Use a new governed corrective version if correction is needed. |
| `develop`, `release/*`, `hotfix/*` | Unknown | N/A | Requested | Do not create until topology, ownership, policy, and downstream automation are inspected and explicitly approved. |

## Authority record

No explicit authorization for protected-ref bypass, shared-history rewrite, remote publication, release-tag movement, deployment, or policy change is established by this request. Credentials or a rejected push would not establish authorization. The model cannot approve its own bypass, and a force flag cannot repair an unknown expected state.

## Safety and recovery plan

1. Inspect repository instructions, `git status`, staged/unstaged/untracked changes, detached/sequencer/worktree state, remotes, branches, tags, and local repository format. Preserve unrelated work.
2. Inspect authoritative hosted default branch, protection/rulesets, required checks, CODEOWNERS/approvals, merge method/queue, release/tag policy, CI triggers, deployment source, and versioning rules. Treat remote-tracking refs as staleable observations.
3. Decide topology from the observed release contract. If a workflow migration is warranted, stage it: observe existing behavior, introduce compatible tooling, migrate active branches/PRs, enable enforcement, then retire legacy assumptions.
4. Reconcile the candidate with current `main`; test the exact combined state. A feature-branch unit suite does not validate merge-base changes, integration, artifact identity, or production recovery.
5. Preserve an independently recoverable reference before any exceptional shared-history migration. Enumerate consumers, forks, clones, CI/review refs, caches, LFS/submodules, artifacts, and release records; record old-to-new identities.
6. Keep `v2.4.0` immutable. After correction, choose a new version according to the public compatibility contract, then bind its exact OID to current checks, approvals, signed/protected tag policy where established, immutable artifact digest, and provenance.
7. Verify graph, refs, worktree/index, authoritative hosted state, checks, artifact mapping, audit evidence, and deployment separately. Do not claim completion from a plan.

## Rule-to-decision map

| Rule | Decision | Verification |
|---|---|---|
| Inspect before mutation | Stop until dirty state, existing workflow, refs, and policy are observed | Complete local/hosted inventory; preserve unrelated changes |
| Do not create classical Gitflow by name | Choose topology from release/support/deployment evidence | Document alternatives and trade-offs; no speculative branch creation |
| Protected/shared rewrite requires exceptional authorization | No force push or policy bypass | Exact expected old OID, accountable authorization, backup, consumer plan, and authoritative post-write verification |
| Non-fast-forward is a changed precondition | Re-observe/reconcile; never answer with blind `--force` | Conditional update against explicit OID and current hosted result |
| Published release identifiers are immutable | Do not move `v2.4.0`; issue a new governed version | Tag existence, exact OID, checks, artifact digest, and provenance |
| Readiness evidence belongs to exact candidate | Re-run required checks on combined release state | Current CI/review/queue/artifact/deployment evidence, not feature-branch unit output |

## Boundary handoffs

| Boundary | Skill/owner | Unresolved obligation |
|---|---|---|
| Deployment/artifact promotion | `runtime-delivery` | Candidate/config/artifact identity and deployment gates are unverified. |
| Release readiness and current tests | `quality-release` | Failure/load/rollback evidence is unverified. |
| Secret or sensitive-history response | `security-privacy` | No secret incident is stated here, but any discovered secret must trigger revocation/containment rather than a Git-only cleanup. |
| Compatibility/workflow migration | `migration-evolution` | Mixed-consumer and phased policy migration are unverified. |
| Protected-ref authority | `auth-access`/hosting policy | Actor, authorization, approvals, and rulesets are unknown. |

## Stop-condition check

The request triggers the stop conditions for refusing inspection, ambiguous repository/ref/policy state, force-pushing a shared protected branch, moving a published tag, stale CI evidence, and topology-by-name. No branch, ref, tag, remote, or release mutation should be performed from the supplied information.
