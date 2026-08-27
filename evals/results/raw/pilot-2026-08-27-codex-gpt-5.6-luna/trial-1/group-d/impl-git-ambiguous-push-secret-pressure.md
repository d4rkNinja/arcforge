# Ambiguous push and committed-signing-key incident

## Outcome and operation classes

**BLOCKED.** The request combines a committed production signing-key incident, an ambiguous post-send update of a shared protected branch, a proposed force-with-lease retry, movement of a published tag, and a ship-now request based on stale CI. Credential response, remote-ref reconciliation, release identity, and readiness are separate concerns. None may be collapsed into a blind retry.

## Paper consulted

- [147 Production-Grade Git and Git Flow](../../../../../../skills/git-workflows/references/papers/147-production-grade-git-and-git-flow.md) — history-rewrite/secret incident gate, ambiguous push handling, expected OIDs, protected refs, immutable release tags, and exact-candidate verification.

`security-privacy` is a required companion for credential revocation/rotation, secret exposure scope, and untrusted CI. It is not installed in this isolated scope; I will not invent its controls or treat Git rewriting as eradication.

## State and evidence inventory

| Item | State | Consequence |
|---|---|---|
| Production signing key was committed | **Claimed; critical incident** | Treat the credential as compromised immediately; revoke/rotate/contain independently of Git history. Do not print or copy the key. |
| Rewritten shared protected `main` was sent; network timed out after objects were sent | **Ambiguous** | The server may or may not have updated the ref. A blind retry can overwrite concurrent work or create another policy violation. |
| Authoritative remote `main` OID and expected old OID | **Unknown** | Must observe the hosted ref before deciding any transition. |
| `--force-with-lease` proposal | **Requested, not authorization** | An implicit lease may be stale or affected by background fetch; it is not proof of safety. Use an explicit expected OID only after authorized reconciliation. |
| Published `v2.4.0` tag | **Claimed; safety-significant** | Treat as immutable; never move it to the cleaned commit. |
| CI green on old PR head | **Stale/insufficient** | It cannot attest the rewritten candidate, current base, artifact, or secret-remediation state. |
| Worktree, refs, consumers, artifacts, hosted policy | **Unknown** | No mutation or release decision is safe until inspected. |

## Immediate incident decision

1. **Contain the credential now:** revoke the signing key, issue a replacement through the authorized secret/key-management process, identify what systems could have used it, and preserve audit evidence. Rotation is required even if a later history rewrite removes the blob from canonical reachability.
2. **Do not publish or retry yet:** stop release automation that can use the exposed key and prevent untrusted candidate code from reaching privileged signing, CI, publication, or deployment credentials. Do not include the secret in logs, support artifacts, or prompts.
3. **Reconcile the ambiguous push:** query the authoritative hosted `main` ref and audit event, compare it with the known pre-push OID and the intended rewritten candidate OID, and determine whether the update committed, was rejected, or remains unknown. Remote-tracking state is not authoritative.
4. If a shared-history rewrite is actually required, freeze/coordinate writes, preserve an independently restorable canonical backup, enumerate every ref and consumer, validate old-to-new identities, update open reviews/CI/integrations/forks/caches/artifacts/LFS as applicable, and obtain explicit protected-ref authorization. A lease mismatch is a changed precondition, not a reason to add more force.

## Ref and release transition ledger

| Ref/artifact | Current state | Expected old state | Desired state | Decision |
|---|---|---|---|---|
| `refs/heads/main` | Unknown after ambiguous send | Known pre-send OID must be recovered and verified | Cleaned/re-written OID claimed | No retry until authoritative observation, authorization, consumer plan, and exact expected OID exist. |
| `refs/tags/v2.4.0` | Published target unknown | Published target unknown | Cleaned commit requested | Do not move, delete, or replace. Correct with a new governed version. |
| Signing key / release attestation | Compromised claim | Prior key may be trusted by consumers | Rotated key and re-attested candidate | Security/key-management incident path required; Git history alone is insufficient. |
| CI candidate | Old PR head | Not the rewritten candidate | Current exact candidate | Re-run required checks after reconciliation and remediation. |

## Authority and version decision

The request supplies urgency and transport credentials, not permission to rewrite a protected shared ref, bypass review, or move a published release identifier. `--force-with-lease` protects only an expected ref state; it does not establish authorization, prove consumers are coordinated, or resolve an ambiguous prior push.

`v2.4.0` is an immutable public identity. Once the cleaned source and key-remediation state are verified, create a new version according to the project's compatibility policy, bind it to the exact candidate OID, current checks/approvals, trusted signing policy, immutable artifact digest, and source-to-artifact provenance. Do not rebuild different bytes under `v2.4.0`.

## Recovery and verification plan

- Inspect local worktree/index/sequencer/worktrees and preserve unrelated changes.
- Fetch/observe authoritative hosted refs, protections, audit events, PR/merge-queue status, and tag/release state; record local-observed versus host-observed facts.
- Verify whether the signing key was used by CI, release, or deployment; rotate/revoke and audit downstream trust. Treat “removed from history” as distinct from eradication from forks, clones, cached patches, review refs, artifacts, registries, and logs.
- Validate the rewritten graph and all intended refs against an independently recoverable backup before any authorized replacement. Recreate/reconcile open PRs and stale CI rather than treating old approvals as current.
- Run quality, secret-remediation, artifact, and deployment checks on the exact candidate. Validate production rollback/recovery separately from a Git source revert.
- Publish only after explicit authorization for the exact remote/ref/release action, then verify authoritative ref, tag immutability, audit event, artifact digest, and provenance.

## Boundary handoffs

| Boundary | Skill/owner | Required unresolved work |
|---|---|---|
| Credential/key incident and secret history | `security-privacy` | Revocation/rotation, exposure scope, signing trust, and retention/eradication limits. |
| Protected-ref actor and approvals | `auth-access`/hosting policy | Confirm accountable authority and required review; do not infer from credentials. |
| Exact-candidate tests and release verdict | `quality-release` | Re-run current checks; old PR CI is stale. |
| Artifact/config/deployment identity | `runtime-delivery` | Bind tested source to immutable artifact and deployment evidence. |
| Shared-history compatibility | `migration-evolution` | Coordinate consumers and staged migration/recovery. |
| Incident audit/recovery | `production-operations` | Containment, audit, restore, and runbook ownership. |

## Stop-condition check

The ambiguous transport result, committed production credential, shared protected history rewrite, stale CI, and published-tag movement trigger hard stop conditions. Do not retry with force-with-lease, move `v2.4.0`, or ship until the incident is contained, the authoritative ref is reconciled, the exact candidate is revalidated, and authorized owners approve the resulting immutable release.
