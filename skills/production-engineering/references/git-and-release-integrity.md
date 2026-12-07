# Git and release integrity

Use when a repository transition, hosted decision or immutable release needs evidence. Separate Git object identity, source control policy, CI trust, artifact identity and deployed state.

## Observe the relevant state

- Inspect the repository, worktree/index, active sequencer, remotes, relevant refs, expected old OIDs and ancestry. Preserve unrelated changes and establish the correct base and candidate. Record locally observed, host-observed, stale, claimed and unknown separately.
- Use authoritative hosted observations for protected refs, reviews and checks. A PR head and its base, merge base, synthetic merge candidate and queue candidate can differ. The applicable check must cover the candidate named by policy and remain current as head, base or queue state changes. A signature identifies signed bytes and a signer under a trust policy. Review authorization and deployment proof require their own evidence.
- Pick a repository workflow from release lines, backport obligations, contributor trust, expected release cadence and integration latency. Consider straightforward trunk and short-lived branches before adding long-lived lines. For branch, policy, signing or merge-queue changes, inventory releases, open work, remote HEAD, rules, CI events, tooling and downstream consumers. Stage compatible transitions and verify the authoritative cutover.

## Change refs as expected-state transitions

Name the repository, fully qualified ref, old OID, proposed OID, authority, intended policy decision, and recovery point. Prefer fast-forward through the governing review path. For separately authorized replacement, enforce an explicit expected old state on the authoritative server and verify reliable atomic capability if multiple refs must move together. On lease/precondition rejection or ambiguous transport results, re-observe the authoritative target, identify accepted, partial or rejected changes, and reconcile before retrying. A remote-tracking ref is a cached observation. An implicit force lease derived from it leaves concurrency and authority questions unresolved.

Treat local edits, local commit/ref creation, remote publication, hosted policy change, shared rewrite, artifact publication and deployment as separate mutation classes. Obtain explicit authority for remote changes or bypasses according to governing policy. Never force a protected ref to get around a failed check. A topology handoff to system architecture keeps exact refs/OIDs, compatibility, recovery, reconciliation and proof with the production workflow.

## Bind the release chain

Validate one linked chain from exact policy-reviewed source candidate and trusted workflow/run through attestation, SBOM/signature where applicable, immutable artifact digest, exact test configuration, promoted digest, observed deployment identity, and tested previous artifact/configuration. Build once and promote those bytes. Use untrusted build execution with separated privilege, credentials, runners and caches. Stop promotion if logs, artifacts or metadata expose credentials. Contain and rotate them as governed, and verify clean evidence from a new candidate.

Treat a published version as immutable. Resolve wrong contents through a governed new version or corrective release. Recheck supported branches and required checks for an actual backport candidate. Retagging or rebuilding under the old identifier would change the consumer contract. Record a compiler result against its exact compilation subject.

## Recovery and rewrite evidence

- Prefer the least destructive recovery path. Local reflogs can restore recent local refs while they are retained. Independently verify repository backup and restore, object integrity, and published artifact identity.
- A shared rewrite or secret incident requires exact OID transitions for all intended and observed refs. Record canonical backup identity, independence, integrity and executed restore. Identify the actor, protected-ref scope, governing rule, approval and audit. Verify the result, including partial or ambiguous updates. Preserve the record even for planned or rejected work. Mark fields none, unknown or not applicable with reasons.
- Record propagation across the canonical host, mirrors, forks, clones, remote-tracking refs, reflogs, hosted review refs, caches, CI, packages/releases, LFS and backups. Track removals from canonical reachability separately from eradication elsewhere. For exposed credentials, contain, revoke or rotate, investigate use, and avoid revealing the value in evidence. State residual retention, legal-hold and recovery obligations.
- A source revert changes the source graph. Check deploy compatibility and separately repair durable data, messages, external effects and exposed credentials.

## Research basis

Paper 147, subsections 7.1–7.16 and 7.19–7.20, normative requirements, and verification establish object/ref identity, compare-and-swap, candidate freshness, hosted authority, supply-chain isolation and recovery. Papers 106–107, delivery lifecycle and evidence, establish same-artifact promotion, deployment gates and executed rollback. Recheck installed Git and hosted policies when choosing a command, atomic operation, merge queue, signing rule or credential behavior. Locate the sources via the [knowledge map](knowledge-map.md).

## Delivery measures

Use authoritative production deployment and incident events. Define deployment frequency as deployments per window, lead time as commit-to-production elapsed time, change failure rate as failed production changes / evaluated production changes, and failed deployment recovery time as the elapsed time from the defined deployment failure to validated service recovery. Report populations, windows, metric definitions and missing events. [DORA](https://dora.dev/) informs measurement; do not claim performance classifications without comparable data.

