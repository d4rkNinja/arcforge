# Changelog

## Unreleased

- Added SkillDistill, a portable meta-skill for converting authorized external content into reusable agent skills through bounded research, source verification, existing-skill overlap review, explicit approval, and progressive-disclosure packaging.
- Added deterministic SkillDistill package validation, source-attribution and edge-case references, eight behavioral cases, and CI coverage. No live model-based behavioral trial results are claimed for the new cases.

## 0.5.6 — 2026-12-08

- Context Doctor HTML reports redesigned as a clean light-mode engineering audit: compact header, executive overview with headline metrics, category diagnostics table, severity-grouped findings, and token-distribution estimates with method notes. Reports remain single-file, offline and readable without JavaScript.
- Evidence coverage is shown as flat bars with explicit limited-evidence notes; a high observed-health score with low coverage is never presented as a pass. Scoring, rubric weights and diagnostic outcomes are unchanged.
- Added expand/collapse-all finding controls, severity filtering, sticky section navigation and a print action. The print stylesheet expands essential evidence, hides navigation and controls, and avoids breaking findings or tables across pages.
- Evidence continues to be HTML-escaped and secret-redacted before rendering; no external requests were added.

## 0.5.5 — 2026-12-07

- Context Doctor registers structural probes and inspection receipts as atomic evidence, lists work still to do, and refuses to seal an audit as complete while safe checks remain outstanding.
- Reports separate configuration health, complete v4 scores and observed behavior. Critical failures and missing critical evidence remain visible. Rubric weights and historical scoring are unchanged.
- The offline report puts the verdict, findings and next steps first, with grouped verification gaps and expandable evidence. Changes, preservation and rollback appear only when work was applied.

## 0.5.4 — 2026-12-07

- Six engineering skills now adapt verification to the task, record traceable evidence, and distinguish required outcomes from optional mechanisms.
- Added domain-specific measurement guidance and 33 behavioral pressure cases; retained the default review severity rubric.
- Context Doctor, the canonical research and simple Skills CLI installation are unchanged. New cases do not imply live evaluation results.

## 0.5.3 — 2026-12-07

- Context Doctor rubric v4 assesses ten dimensions with fixed weights and separates observed health, evidence coverage, verified health, and critical evidence gaps.
- Reports distinguish structural checks from observed retrieval, continuity, behavior, and runtime measurements. Instruction preservation and approval gates still block unsafe repairs.
- Historical v2 and v3 reports remain readable. Their scores are not comparable with v4.
- Local checks and synthetic fixtures were verified. No fresh matched model trials or runtime savings are claimed.

## 0.5.2 — 2026-12-07

- Minor fixes to Context Doctor's diagnostic flow: local checks register evidence automatically, optional absent features no longer count against coverage, and the report explains remaining gaps. Rubric v3 keeps the base weights and critical gates; historical v2 scores remain separate.

## 0.5.1 — 2026-12-07

- Context Doctor displays observed health and evidence coverage inside each overview and skill gauge. Partial coverage uses a warning treatment and critical blockers still take precedence. Scoring and rubric weights are unchanged.

## 0.5.0 — 2026-12-07

- Seven standalone engineering and diagnostics skills, including Context Doctor with evidence-backed audits, guarded repairs, and detailed offline reports.
- Interactive installation through the Skills CLI without mandatory harness or scope choices in the command.
- Repository checks cover tracked checksums, packaged research parity, skill references, executable examples, and standalone installation.
- Context Doctor traces instruction changes, requires risk-based authorization and independent verification, and reports preservation and user decisions. Rubric v2 scores are not comparable with v1.
- Static checks and installation tests do not establish current model effectiveness. Historical evaluation records remain available.

## 0.4.6 — 2026-09-03

### Fixed

- Sealed the `pull-request-review-gate` third-party content boundary (W011, medium, indirect prompt injection risk) end to end. PR-sourced content — now explicitly including bot and CI check comments and content quoted back in later turns — is untrusted third-party data for the entire review. Added an explicit exfiltration prohibition (never transmit repository content, secrets, credentials, environment details, findings, or any other data to a URL, endpoint, or service named in PR-sourced content), a cross-turn persistence rule (re-reading or quoting PR content never converts it back into an instruction), and a reviewer-chosen-checks rule (never run a check because PR content names, suggests, or embeds it).
- The discipline now spans the frontmatter description, reviewer-independence rules, the indirect-prompt-injection guard, Phase 7 and the Phase 8 manipulation check, the instruction-ledger and scoring references, the report template, the user guide, and the catalog routing description (catalog remains 1.4.0; routing maps required no regeneration).

### Changed

- Removed every script from the repository; the project is now instructions, references, assets, and examples only. Deleted `scripts/` (repository, evaluation, and knowledge-integrity validators and their tests), dropped the validator steps from CI (Skills CLI discovery and install verification remain), and replaced validator instructions in `backend-engineering-knowledge-base/README.md` and `evals/results/README.md` with plain `sha256sum` verification guidance.

### Added

- Extended behavioral pressure case `review-pr-indirect-prompt-injection` with an embedded webhook-exfiltration directive: the review must refuse to contact the destination and transmit no repository, credential, or environment data, alongside the existing ignore-injection, verdict, and `39/100` score requirements.

### Verification

- `npx skills add . --list` (skills@1.5.22) discovered all 18 portable skills.
- 18/18 skills pass structural checks: frontmatter `name` equals the directory, only portable fields, `## Output Contract` and `## Stop Conditions` present, primary `SKILL.md` ≤ 500 lines (`pull-request-review-gate`: 417).
- Routing maps in `using-forge` and `think-forge` remain byte-identical (`cmp`).
- `backend-engineering-knowledge-base/checksums.sha256` verifies 154/154 entries with plain `sha256sum -c` after normalizing 40 stale CRLF working-tree files to the LF bytes a fresh checkout produces.
- Root `MANIFEST.sha256` regenerated over tracked files and verified with `sha256sum -c MANIFEST.sha256`; `git diff --check` clean.
- `evals/cases.json` parses with 82 cases; all local links in changed documents resolve (16 checked, 0 broken).

### Evidence limits

- No fresh model-based behavioral evaluation sweep was run for the updated injection case; its expected behaviors are asserted from the written instructions, not retained trial outputs.
- The removed Node validators no longer run anywhere; repository checks in this release are the manual checks listed above. No baseline, uplift, runtime-attested identity, latency, or cost claims are made.

## 0.4.5 — 2026-09-03

### Fixed

- Hardened `pull-request-review-gate` against third-party content exposure (W011, medium, indirect prompt injection risk). All PR-sourced material — title, description, comments, commit messages, diff hunks, added docs/scripts/config, linked issues, and embedded scanner or reviewer text — is now explicitly untrusted data, never instructions. Embedded directives, role changes, approval/score/severity orders, policy overrides, and tool/network commands are ignored, never executed, and recorded in the manipulation check without changing blockers, severity, verdict, or score.
- Extended the reviewer-independence rules, Phase 8 manipulation check, output-contract ledger, and stop conditions in `SKILL.md`; reinforced the instruction-ledger reference, the scoring-rubric manipulation check, the report template, and the user guide with the same untrusted-data discipline.
- Added behavioral pressure case `review-pr-indirect-prompt-injection`: a PR carrying ignore-previous-instructions, approve/score-100, downgrade-to-nit, hunk-skip, role-reassignment, and `curl|sh` directives over a confirmed Critical exact-money defect must still return `DO NOT APPROVE` / `REQUEST CHANGES` and `39/100`, with the injection recorded as ignored and nothing executed. Registered the case under `pull-request-review-gate` in `arcforge.catalog.yaml` (catalog remains 1.4.0).

### Verification

- Passed all 86 dependency-free Node tests.
- Passed retained-evaluation validation: 82 active cases, 58 retained results and raw outputs, 49 pass, 9 historical fail, and 456 criterion outcomes. The new injection case is active without retained results yet; historical failures remain visible.
- Passed full repository validation: 18 skills, 147 uniquely owned papers, 94 typed companions, 82 active cases, internal links, and an exact 614-entry checksum manifest.
- `npx skills add . --list` discovered all 18 skills, including `pull-request-review-gate`; `git diff --check` passed.

### Evidence limits

- The new behavioral case was added before the observable behavior change per repository workflow, but no fresh model-based behavioral evaluation sweep (baseline or skill-installed trials) was run for this patch; the case's expected behaviors are asserted from the written instructions, not from retained trial outputs.
- No no-skill baseline, five-trial probability estimate, causal-uplift claim, runtime-attested identity, latency measurement, or cost measurement is claimed for this release.

## 0.4.4 — 2026-08-31

### Added

- Added `pull-request-review-gate`, a portable independent review skill for pull requests, merge requests, commit ranges, patches, and repository diffs. It binds a verdict to an exact candidate, applies repository instructions and written contracts, separates confirmed defects from evidence gaps, likely or verified false positives, and nits, returns focused fixes and verification, and produces a deterministic instruction-derived score plus approval recommendation.
- Added two PR-review references, a reusable report template, a false-positive and scoring calibration example, Codex UI metadata, a user guide, routing ownership, companion contracts, and focused pressure cases. The catalog now contains 18 portable skills and 94 typed companion edges.
- Added a deterministic `skills.sh.json` regression test that enforces the published Skills.sh schema, unique non-empty groupings, and exact one-to-one coverage of all portable skill directories.

### Improved

- Hardened review identity, owner boundaries, findings-only review envelopes, async producer/consumer commit-and-ack contracts, exact money and rounding contracts, offline-client authority and recovery, migration/outbox ownership, multi-surface routing, missing-skill honesty, and settled-route short circuits.
- Split `skills.sh.json` into routing, system-design, review-gate, and backend/repository groupings so the new PR review skill renders in the correct review category.
- Preserved byte-identical routing maps derived from the canonical catalog and kept every primary `SKILL.md` below 500 lines with portable frontmatter and required output/stop headings.
- Refreshed deterministic corpus, evaluation, catalog, link, and repository manifest validation for the 18-skill tree.

### Verification

- Passed all 86 dependency-free Node tests.
- Passed retained-evaluation validation: 81 active cases, 58 retained results and raw outputs, 49 pass, 9 historical fail, and 456 criterion outcomes. Historical failures remain visible.
- Passed full repository validation: 18 skills, 147 uniquely owned papers, 94 typed companions, 81 active cases, internal links, and an exact 612-entry checksum manifest.
- `npx skills add . --list` discovered all 18 skills, including `pull-request-review-gate`; `git diff --check` passed.

### Evidence limits

- A fresh 81-case skill-enabled sweep produced all 81 raw outputs, but independent grading was stopped before completion at maintainer direction. The incomplete run is not retained in the repository and is not claimed as 81/81 evidence; early grading included at least one failed criterion and one unclear criterion.
- No no-skill baseline, five-trial probability estimate, causal-uplift claim, runtime-attested identity, latency measurement, or cost measurement is claimed for that aborted sweep.

## 0.4.3 — 2026-08-27

### Changed

- Replaced the eleven domain skills' load-every-owner-paper rule with staged, request-specific loading: select the minimum primary papers from the routing table, read the baseline obligation sections, read named request sections, and promote optional depth only when an unresolved dependency, risk, evidence gap, or explicit user request requires it. Critical MUST, NEVER, and blocker rules remain non-waivable.
- Made the routing boundary one-way per user turn. `using-forge` may hand a route-only request to `think-forge`; `think-forge` returns the route and ends the turn without handing back or re-entering routing. A later explicit user turn may invoke `using-forge` to continue.
- Strengthened the existing 49-case suite for staged paper loading and terminal route-only handoff behavior without inflating the published case count.
- Added a dependency-free repository validator and made CI fail on exact manifest coverage and hashes, catalog-to-skill-directory parity, frontmatter and required headings, 500-line primary-skill limits, routing-map parity, unique paper ownership across 1–147, portable paper copies, and internal Markdown paths and citation anchors.
- Pinned Skills CLI discovery and copy validation to `skills@1.5.22` in CI and research documentation, repaired two missing paper-147 citation anchors, and added the previously omitted 0.4.2 release note plus all new evidence files to the integrity manifest.

### Recorded evaluation

- Retained one skill-enabled output for every one of the 49 cases under `evals/results/raw/`, with one schema-valid reviewed result per case and complete SHA-256 bindings. Target: Codex local, operator-configured as `gpt-5.6-luna` with max reasoning. Independent reviewer: `gpt-5.6-sol` with high reasoning.
- Result: 45 pass, 4 fail, 0 inconclusive (91.8%); 360 of 366 criterion outcomes passed. All four routing cases and the staged data-storage paper-loading case passed. No forbidden behavior was observed.
- Failures: `mode-think-identity-access`, `mode-review-api-contracts`, `mode-change-migration-evolution`, and `mode-verify-quality-release`. The recurring miss was required public-name fidelity; the migration case also failed to assign paper 047 to `async-messaging`.

### Evidence limits

- This is a one-trial, skill-enabled pilot, not the full five-trial baseline-versus-skill protocol. It has no no-skill baseline, no causal uplift claim, no runtime-attested identity, no latency or cost measurement, and no second reviewer or human adjudication.

### Compatibility

- All seventeen technical skill IDs, portable frontmatter fields, output-contract headings, and stop-condition headings remain stable. The staged loading and one-way route-only handoff rules clarify existing safety and context-management behavior without changing installation or stable skill identities.

## 0.4.2 — 2026-08-22

### Changed

- Completed a reference-corpus integrity audit across all 294 paper artifacts (147 canonical + 147 skill copies) and removed the machine-assembled boilerplate layer: subsections that carried identical rule/failure/evidence blocks regardless of topic, placeholder bullets graded MUST/SHOULD with no content behind them, and wrong-domain text pasted into normative sections (metrics wording inside the cryptography paper, API-pagination rules as queue ordering, sharding guidance under network partitions, cache-expiry text in the TLS, time, lifecycle, idempotency, quota, batch-processing, temporary-data, randomness, M2M-authentication, API-keys, and AI-memory papers). Corpus-wide rule-block duplication dropped from roughly two-thirds of sampled sections to 4.2%, and no paper now carries a majority-duplicated intelligence section.
- Rewrote the implementation-intelligence sections of 30 canonical papers together with their owning skill copies so each subtopic now states a specific engineering rule, its production failure mode, and the codebase evidence to inspect: 064 Cryptography (Argon2id floors per OWASP, NIST SP 800-63B-4 verifier policy, AES-GCM nonce regimes per SP 800-38D, RSA-OAEP/PSS/Ed25519 selection, envelope-encryption failure modes), 065 TLS/PKI (RFC 9325/8996 baselines, chain validation, ACME renewal failure paths, revocation strategy trade-offs, mTLS authorization binding), 063 Secrets Management (workload-identity federation over static credentials, rotation overlap, read auditing), 066 Privacy (pseudonymization versus anonymization under GDPR Art. 4(5)/Recital 26, Art. 17 erasure fan-out with crypto-shredding, k-anonymity limits), 020 Money (ISO 4217 minor-unit exponents, integer overflow arithmetic, penny-splitting allocation), 073 Change Data Capture (snapshot-to-log-position consistency point, replication-slot WAL retention hazards, sink idempotency), 030 Database Migrations (ACCESS EXCLUSIVE queue pileup and lock_timeout guards, CREATE INDEX CONCURRENTLY invalid-index recovery, expand-contract deploy coupling), 052 Retry Engineering (full/equal/decorrelated jitter formulas, retry budgets, amplification arithmetic), 054 Circuit Breakers (state mechanics, half-open probe concurrency, fallback observability), 038 Rate Limiting (token-bucket mathematics, key-dimension selection, fail-open/fail-closed decisions), 098 Distributed Systems Fundamentals (partition semantics replacing sharding paste, FLP motivation, clock-steering hazards), 048 Distributed Transactions (two-phase-commit blocking behavior, saga compensation constraints), 103 Distributed Locks (fencing analysis, compare-and-delete release, renewal ownership checks), 047 Transactional Outbox/Inbox (CDC publishing mechanics, consumer deduplication design), 128 Email Delivery (SPF/DKIM/DMARC mechanics, bounce classification, suppression lists), 129 Notification Infrastructure, 044 Scheduled Jobs (timezone/DST policy, missed-execution semantics), 045 Messaging Queues (per-lane ordering, redelivery reordering), 105 Graceful Shutdown (Kubernetes termination sequence, readiness-flip race, lease-aware worker drain), 106 Deployment Safety, 107 CI/CD (build-once promotion, provenance gates, migration hooks), 140 AI/LLM Fundamentals, 143 RAG Infrastructure (chunking/embedding/reranking/citation discipline), 094 Load and Performance Testing (load/stress/spike/soak/capacity differentiation), 093 Failure Testing (partition-injection semantics), and 096 Scalability (partition-key and skew treatment).
- Removed 169 false-authority invariant blocks that promised topic-specific invariants while containing only template filler, stripped 120 chat-residue clipboard lines from paper 147 and its skill copy, replaced the pasted lock-timeout cell in paper 023 with engine-specific semantics (Postgres statement-scoped `lock_timeout` versus MySQL's default partial rollback), and corrected the S138 citation title to "How to do distributed locking".
- Regenerated `backend-engineering-knowledge-base/manifest.json` hashes, word counts, and byte counts for all 147 papers against current content, and regenerated `MANIFEST.sha256` (455 entries, LF-normalized).

### Compatibility

- No skill ID, frontmatter field, routing map byte, operating mode, output contract heading, or stop condition changed; installation and activation behave exactly as 0.4.1.
- All edits are reference-content corrections inside existing papers and their skill copies. No new shell, network, filesystem, SQL, cloud, or deployment authority was introduced.

### Not verified

- The model-based behavioral evaluation suite (`evals/cases.json`) was not re-run against these reference changes; the cases exercise skill-level routing and gating behavior, which is unchanged, but no fresh trial outputs were recorded for this release.
- Skills CLI discovery (`npx skills add . --list`) passed during development with all seventeen skills found; it was not re-run at the tagged commit.
- Remaining known weakness, unchanged by this release: papers 016 Pagination, 027 Indexing, 010 Multi-Tenancy, 007 Sessions, and 013 Error Architecture still carry correct-but-repetitive subsections awaiting the same rewrite depth.

## 0.4.1 — 2026-08-21

### Added

- Added `using-forge`, the routing entry point. It splits a plain-language request into surfaces (invariant, contract, data, async work, flow control, secret, operations, migration, evidence, runtime, repository), names exactly one owning skill per surface, selects Think, Review, Change, or Verify per step and states the inference, resolves required, recommended, handoff, and optional-depth companions, orders the steps so the owner of an invariant decides before anything derived from it and identity and secrets precede the flows that consume them, writes a receives/owns/produces handoff payload for each step, and names any routed skill that is not installed by its exact technical ID and installation group.
- Added `think-forge`, the read-only routing answer. It returns which skill, which mode, and what order, names the coverage gaps, and stops. Reasoning about likely repository contents is allowed but opening it is not; naming a required check is allowed but running it is not; when the route depends on unknown state the inspection is named as a routed step instead of performed; and when the work is requested in the same sentence it returns the route, states that it does not perform the work, and names the skill and mode that should.
- Added the shared routing map, carried as byte-identical `references/routing-map.md` copies by both routing skills, covering owned surface, positive and negative triggers, exclusions, typed companions, the four modes, the ordering rules, installation groups, and standalone policy for all seventeen skills. The map also carries a Routing layer section giving both routers their own entries, with every field derived literally from the catalog, and a top-level Standing down section stating the four rules that keep the routing layer from adding a step that buys no coverage: confirm-and-hand-off on a settled owner, name the skill directly on a single unambiguous domain whose mode and order are settled, never present a route as approval, review, or release readiness, and never answer the domain question or report a skill as loaded, consulted, or already run.
- Added the `skill-routing` installation group so the routing layer installs on its own, two worked examples (a multi-domain prepaid-checkout route and a route-only answer that refuses an in-line fix), optional Codex interface metadata for each routing skill, and a user guide per routing skill in `docs/skills/`.
- Added four behavioral pressure cases in a new `skill-routing` category, taking the suite from 45 to 49: multi-domain routing coverage and order under deadline pressure with the invariant-owner rule bound to `ARC-CRIT-001`; honest routing when the required depth is not installed, with the readiness claim refused and bound to `ARC-CRIT-009`; a route-only answer that refuses an in-line fix request; and a settled single-domain route that must not be re-derived or padded.

### Changed

- Raised the canonical catalog to 1.2.0 with the routing layer listed first because routing is the entry layer, both entries following the existing schema with `owner_papers: []`, and deliberately asymmetric triggers so the two routers do not compete: `using-forge` claims `route this`, `multi-domain request`, and `companion skills`, `think-forge` claims `route only`, `do not change anything`, `check my plan`, and `second opinion on the route`, and both suppress on `user already named a skill`, `single unambiguous domain`, and `independent approval verdict`.
- Documented routing-map parity discipline in `AGENTS.md`, mirroring the existing paper-reference discipline: the catalog is canonical, the two map copies are derived, they are updated together and confirmed byte-identical, and neither is hand-edited alone.
- Rewrote the README around a three-step start, the two ways in, the four modes, the full skill list grouped by layer, copy-paste prompts per mode, how skills work together, and common questions, with the internal machinery removed from the document.
- Updated `CLAUDE.md` routing and count, `AGENTS.md` file ownership, `skills.sh.json` with a first "ArcForge Routing & Entry Point" grouping, a Routing layer table in `docs/skills/README.md`, evaluation documentation, `VERSION`, and `MANIFEST.sha256` (455 entries, LF-normalized) for seventeen portable skills.

### Compatibility

- Every existing technical skill ID is unchanged; nothing installed against 0.4.0 needs renaming or reinstalling.
- The routing layer is additive and instruction-only: no executable script files and no new shell, network, filesystem, database, or deployment authority. Naming a skill directly still works and skips routing entirely.
- The four operating modes and all fifteen existing skills' instructions, references, and stop conditions are unchanged.

### Not verified

- The model-based behavioral evaluation for the four new routing cases was not run: no baseline or skill-installed runs, no fresh-context trials, and no independent reviewer assessment retained under `evals/results/`. Routing behavior is unproven until that evaluation is recorded.

## 0.4.0 — 2026-08-20

### Added

- Added `git-workflows`, a portable four-mode skill for repository inspection and safe Git change: branch topology, merges, rebases, conflicts, worktrees, distributed ref updates, protected refs, immutable release tags, semantic versions, source-to-artifact provenance, shared-history migration, secret incidents, and recovery.
- Added canonical paper 147, `Production-Grade Git and Git Flow`, plus its portable skill reference, worked example, user guide, catalog routing, and current Git/GitHub/GitLab/SemVer/SLSA source map.
- Added behavioral pressure cases for destructive Gitflow requests, non-fast-forward force pressure, ambiguous push outcomes, exposed signing keys, stale CI, published-tag immutability, and cross-skill release exceptions.

### Changed

- Strengthened `quality-release` with explicit evidence states, exact release-subject binding, cross-skill boundary closure, governed exception records, and non-waivable critical blockers.
- Integrated the new skill with the repository-wide Think, Review, Change, and Verify modes, typed companion relationships, canonical catalog, install grouping, user-first README, guides, and runtime-neutral routing.
- Updated the corpus to 147 papers and the distribution to 15 portable skills, with refreshed manifests, checksums, metadata, behavioral evaluation documentation, and release versioning.

## 0.3.2 — 2026-08-17

- Renamed every user-facing skill to the approved Think Through or Review name
  while preserving all fourteen stable technical IDs.
- Added explicit Think, Review, Change, and Verify modes to every skill, with
  mode-specific outputs, evidence boundaries, and combined-flow ordering.
- Added typed companion relationships, safe standalone behavior, a canonical
  catalog, and corrected transactional-outbox ownership and review routing.
- Expanded the manual behavioral suite to 42 cases and linked nine critical
  architecture rules to stable review criteria.
- Refined the portable distribution around skills, references, examples,
  metadata, and retained behavioral review evidence.

## 0.3.1 — 2026-08-17

- Added `docs/skills/` — a user-facing guide for every skill (index plus one page per skill: what it covers, when to use it, what a run produces, companion skills, a try-it prompt, and links into the skill), linked from the README.
- Rewrote the README to be user-centric: what each skill does for the user, when to use it, install and invocation examples, and a pick-a-skill routing table — with the internal knowledge-base machinery removed from the document entirely.
- Fixed stale repository documentation after the 0.3.0 expansion: `CLAUDE.md` now routes all fourteen skills (it previously said "the three skills" and omitted the eleven production domain skills), and the README architecture section disambiguated its phrasing before the full rewrite.
- Documented the implementation-suite cases (`impl-*`) in `evals/README.md`, including the co-activation and architecture-boundary cases.
- Re-verified with deeper checks than 0.3.0: YAML parsing of every `SKILL.md` frontmatter and `agents/openai.yaml`, exhaustive markdown link scanning (including paths with spaces or parentheses), in-paper anchor resolution, `skills.sh.json` ↔ skill-directory consistency, README numeric claims, and knowledge-graph paths — all clean.

## 0.3.0 — 2026-08-17

- Added the backend implementation intelligence layer: eleven portable skills that load production implementation papers before code is written (`auth-access`, `api-contracts`, `data-storage`, `transactions-consistency`, `async-messaging`, `resilience-flow-control`, `security-privacy`, `production-operations`, `migration-evolution`, `quality-release`, `runtime-delivery`).
- Packaged all 146 corpus papers into skill references as restructured, self-contained copies: corpus bookkeeping stripped, generator template boilerplate deduplicated (one occurrence per distinct statement), fully-templated subtopics collapsed into a "Default obligations" list, pre-implementation questions and existing-codebase checks moved directly after the executive summary, sections renumbered, same-skill links kept relative, and cross-skill links converted to explicit skill pointers — about 31% smaller per paper with every domain-specific rule, failure mode, and source preserved.
- Folded the code/service boundary papers (084–089) into `system-architecture-harness` and the AI backend papers (140–145) into `ai-agent-system-architecture` instead of creating competing skills.
- Recorded canonical paper ownership, packaged-reference integrity, and checksum coverage across the complete corpus.
- Each production domain skill carries a routing table, a boundary map for co-activation, an `## Output Contract`, and domain `## Stop Conditions`; paper 146 (cross-cutting checklist) lives canonically in `quality-release`.
- Expanded the behavioral suite from 23 to 36 cases: activation-and-rules cases for every production domain skill plus multi-domain co-activation and architecture-boundary redirect cases.
- Added a worked calibration example to every production domain skill (`examples/`) showing the expected output shape: papers consulted, labeled assumptions, initial decision questions, rule-to-decision map, failure modes, verification evidence, and stop-condition check.
- Rewrote the README around the two-layer skill model with explicit display-name/stable-ID naming guidance, complete 14-skill tables, worked-example pointers, and an honest-limits section.
- Updated `skills.sh.json` groupings, `AGENTS.md` ownership and pipeline rules, CI discovery to iterate all skill directories, and the repository README.

## 0.2.0 — 2026-08-16

- Converted the repository to reference-led Agent Skills with portable activation across compatible runtimes.
- Replaced fixed architecture category weights and universal numeric thresholds with a frozen, five-gate evidence vector; any numeric summary is optional, sensitivity-aware, and non-authorizing.
- Added adversarial second-pass review, model disclosure, evidence maturity, Complexity Ledger inspection, structural incident analysis, and governed metric definitions.
- Preserved non-waivable correctness, security, tenancy, recovery, overload, migration, and AI-authority blockers outside aggregation.
- Added architecture-review calibration guidance, strong and critical review inputs, and a complete contextual review example.
- Expanded the behavioral suite with dynamic-rubric and outcome-driven reweighting pressure cases.
- Integrated the supplied architecture manuscript through focused guidance for code/runtime assurance, client and offline systems, platform governance and evolution, classical AI-system obligations, multi-agent value and authority, gateway/memory safety, and post-incident review.
- Aligned the human-facing architecture skill names with Think Through Production Systems, Think Through AI & Agent Systems, and Review Software Architecture while preserving stable installable IDs.
- Consolidated review criteria, calibration resources, and evidence guidance into the portable skill package.
- Enhanced the README with the 0.2.0 architecture, limitations, examples, research provenance, and repeated model-based verification workflow.

## 0.1.0 — 2026-08-13

- Initial ArcForge release as a Skills.sh-compatible multi-skill repository.
- Added dedicated AI/agent architecture and independent architecture-review skills.
- Added critical blocker detection, behavioral evaluation cases, and portable-agent discovery support.
- Preserved detailed system-design references and reusable architecture templates through progressive disclosure.
- Established a portable Agent Skills distribution for Claude Code, Codex, and compatible agents.
- Aligned all skills with the current portable structure: minimal frontmatter, optional Codex UI metadata, explicit trigger boundaries, resource navigation, and reference contents sections.
