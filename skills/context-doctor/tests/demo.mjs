import { writeFileSync } from 'node:fs';
import { seal, sealAssessment } from '../scripts/assess.mjs';
import { collect } from '../scripts/diagnostics.mjs';
import { rubricFor } from '../scripts/score.mjs';
import { render } from '../scripts/render-report.mjs';

export const demoDate = new Date('2026-12-07T14:20:00.000Z');
const filePath = 'skills/release-notes/SKILL.md';
const guide = 'skills/release-notes/references/guidance.md';
const requirement = {
  id: 'REQ-release-guide', path: filePath, location: 'Line 17', summary: 'Use the release guide for release-note tasks.',
  intent: 'Keep the full workflow available to release-note authors.', scope: 'Release-note tasks', strength: 'MUST',
  category: 'Reusable workflows', protected: false, activation: 'Release-note skill reference', activationKind: 'SCOPED_REQUIRED',
  proposedAction: 'RELOCATE', proposedDestination: guide, expectedActivation: 'Read the relative guide link on every release-note task.',
  method: 'Compare the original workflow with the installed guide and verify the relative link.', risk: 'Medium',
};
const uncertain = { ...requirement, id: 'REQ-settlement', path: 'AGENTS.md', location: 'Line 80',
  summary: 'Settlement review applies before month-end close.', intent: 'Keep the business review in place.',
  scope: 'Month-end close', category: 'Business requirements', protected: true, activation: 'Root project instructions',
  activationKind: 'ALWAYS_ON', proposedAction: 'DEFER_FOR_CLARIFICATION', proposedDestination: 'AGENTS.md',
  expectedActivation: 'Retain root project instructions.', method: 'Compare original and candidate; clarify overlapping scope.', risk: 'Low' };
const review = Object.fromEntries(['semantic', 'protectedRetention', 'scope', 'strength', 'discoverability', 'regression']
  .map(key => [key, 'preserve-review']));
const checks = (status, evidence) => ({ status, evidence: [evidence], limitation: 'Synthetic fixture; no runtime claim.' });
const captured = phase => `2026-12-07T14:${phase ? '15' : '00'}:00.000Z`;
function snapshot(after) {
  const timestamp = captured(after);
  const instructionTokens = after ? 400 : 2400;
  const skillTokens = after ? 450 : 1400;
  const guideTokens = after ? 780 : 0;
  const checksForFile = checks(after ? 'PASS' : 'FAIL', after ? 'links' : 'F-broken-link');
  const artifact = (path, type, estimatedTokens) => ({ path, type, estimatedTokens, bytes: 4 * estimatedTokens,
    scope: '.', candidateHarness: 'Portable', inferredActivation: type === 'Skill' ? 'On-demand candidate' : 'Repository resource',
    modified: timestamp, tracking: 'Tracked', localStatus: after ? 'Modified' : 'Clean', daysSinceModification: 0,
    freshness: 'Unverified freshness', action: after ? 'Retain and evaluate' : 'Review before editing', lastValidated: null });
  return seal({
    capturedAt: timestamp,
    files: [artifact('AGENTS.md', 'Instruction', instructionTokens), {
      ...artifact(filePath, 'Skill', skillTokens), checks: { 'knowledge-links': checksForFile,
        'skill-activation': { status: 'UNKNOWN', evidence: [], limitation: 'No runtime activation trial.' } },
      freshness: after ? 'Review recommended' : 'Unverified freshness', lastValidated: after ? timestamp : null,
    }, ...(after ? [artifact('skills/release-notes/references/guidance.md', 'Reference', guideTokens)] : [])],
    context: { method: 'Synthetic static token estimate', byType: { Instruction: instructionTokens, Skill: skillTokens, ...(after ? { Reference: guideTokens } : {}) },
      discovered: instructionTokens + skillTokens + guideTokens, rootCandidates: instructionTokens, scopedCandidates: 0, skillMetadata: 45,
      duplicates: 0, optional: guideTokens },
    checks: { 'context-measurement': checks('PASS', 'scan'), 'knowledge-links': checksForFile, 'skill-metadata': checks('PASS', 'metadata') },
    verification: [
      { id: 'scan', check: 'Candidate inventory', status: 'PASS', evidence: 'Synthetic budget and scope measurements.' },
      { id: 'metadata', check: 'Frontmatter', status: 'PASS', evidence: 'Synthetic metadata example.' },
      { id: 'links', check: 'Reference validation', status: after ? 'PASS' : 'FAIL', evidence: after ? 'Fixture link target is present.' : 'Fixture target missing.' },
      { id: 'trial', check: 'Behavioral evaluation', status: 'UNKNOWN', evidence: 'No live trial.' },
      { id: 'preserve-review', check: 'Requirement coverage and comparison', status: 'PASS',
        evidence: 'Synthetic review of the frozen obligations, original scope, candidate destinations and applicable structural regression checks.' },
    ],
    ...(after ? { instructionResults: { reviewer: 'Synthetic independent reviewer', coverage: 'preserve-review', rows: [
      { id: requirement.id, action: 'RELOCATE', destination: guide, resultSummary: 'The release workflow is in the installed guide.',
        activation: 'Required relative link from the workflow', strength: 'MUST', activationKind: 'SCOPED_REQUIRED', approval: 'AUTHORIZED_SCOPE', checks: review },
      { id: uncertain.id, action: 'DEFER_FOR_CLARIFICATION', destination: 'AGENTS.md', resultSummary: 'Review still required before close.',
        activation: 'Root project instructions', strength: 'MUST', activationKind: 'ALWAYS_ON', approval: 'NOT_REQUIRED', checks: review },
    ] } } : { instructionBaseline: { affectedPaths: [filePath, guide, 'AGENTS.md'], coverage: 'preserve-review',
      requirements: [requirement, uncertain] } }),
    findings: [...(after ? [] : [{ id: 'F-broken-link', severity: 'High', kind: 'Structural', title: 'Skill reference target missing',
      path: filePath, location: 'Line 17', scope: 'Release-note workflow', evidence: 'Relative fixture link target does not exist.',
      impact: 'Release steps cannot be located.', recommendation: 'Restore the verified guide and recheck the installed skill.',
      limitation: 'No runtime activation trial.' }]), { id: 'F-unrun', severity: 'Informational', kind: 'Behavioral',
      title: 'Runtime behavior remains unverified', path: 'AGENTS.md', location: 'Root instruction', scope: 'Project',
      evidence: 'No approved model trial.', impact: 'Behavior effects are unknown.', recommendation: 'Run matched trials before claiming behavior gains.',
      limitation: 'This is example data.' }],
    ...(after ? { resolutions: [{ finding: 'F-broken-link', verification: 'links' }] } : {}),
    behavior: { status: 'UNKNOWN', summary: 'No live model trials were run.' },
    limitations: ['All inputs are synthetic.', 'Disk estimates are not measured inference costs.'],
  });
}

export function demo() {
  return {
    schemaVersion: 2, rubricVersion: 2, demo: true, runId: 'example-001', project: 'Example release workspace',
    scope: 'Synthetic project fixture', runtime: { harness: 'Example CLI', version: '1.0 (fixture)', evidence: 'Illustrative identity only.' },
    mode: 'Repair', methodology: 'Synthetic paired structural checks across a fixed fixture scope.',
    before: snapshot(false), after: snapshot(true),
    decisions: [{ id: 'close-scope', requirements: [uncertain.id], question: 'Does the close rule apply to sandbox settlements?',
      reason: 'The scope affects which agents must request the review.', proposal: 'Keep the rule as written until the owner responds.',
      status: 'UNRESOLVED', recordedAt: '2026-12-07T14:05:00.000Z' }],
    changes: [{ path: filePath, problem: 'The release guide was missing from the installed skill.', action: 'Restored on-demand guide',
      reason: 'Keep optional workflow detail in a referenced resource.', evidence: 'Fixture target and relative link verified.',
      before: '1,400 estimated tokens', after: '450 estimated tokens', verification: 'Link probe passed; behavior unrun.',
      rollback: 'Restore the private baseline after checking the current fingerprint.',
      diff: '@@ -15,2 +15,2 @@\n-See the old release guide.\n+See [the release guide](references/guidance.md).'
    }],
  };
}

export const fence = html => `# ArcForge Context Doctor: complete HTML example\n\nThis generated example uses synthetic data. To render your own validated assessment, use the [report workflow](../references/report-generation.md). Do not edit this example directly.\n\n\`\`\`html\n${html.trimEnd()}\n\`\`\`\n`;

export function adaptiveDemo(version = 3) {
  const result = { ...demo(), schemaVersion: version, rubricVersion: version };
  for (const phase of ['before', 'after']) {
    const snapshot = result[phase];
    const finding = snapshot.findings.find(f => f.id === 'F-broken-link');
    if (finding) finding.criterion = version === 4 ? 'KI-01' : 'knowledge-links';
    if (phase === 'after') snapshot.resolutions = version === 4 ? [] : [{ finding: 'F-broken-link', verification: 'CD-links' }];
    snapshot.files = snapshot.files.map(file => ({ ...file, sha256: '0'.repeat(64),
      ...(version === 4 && file.checks ? { checks: { 'KI-01': file.checks['knowledge-links'] } } : {}) }));
    const files = snapshot.files.map(file => ({ ...file,
      validation: { status: 'PASS' }, ...(file.type === 'Skill' ? { references: [
        { status: phase === 'before' ? 'Missing target' : 'Present', line: 17 },
      ] } : {}) }));
    snapshot.diagnostics = collect({ ...snapshot, files, scope: 'Project candidates', skipped: {},
      diagnostics: { markers: ['JavaScript/TypeScript', 'git'], configurationChecks: [] } }, rubricFor(version), phase);
    if (version === 4) {
      snapshot.diagnostics.comparisonBasis = 'Synthetic fixed fixture, scope and methodology';
      // The example uses an explicit targeted probe, not disappearance of the finding.
      if (phase === 'after') {
        snapshot.diagnostics.registry.push({ ...snapshot.diagnostics.registry.find(row => row.id === 'CD-links'),
          id: 'CD-link-repaired', criterionIds: ['KI-01'], artifact: filePath, check: 'Verify the replacement link for the baseline finding',
          observations: { finding: 'F-broken-link', checked: 1, valid: 1 } });
        snapshot.resolutions = [{ finding: 'F-broken-link', verification: 'CD-link-repaired' }];
      }
    }
  }
  return sealAssessment(result);
}

if (import.meta.main) {
  const html = render(adaptiveDemo(4), demoDate);
  if (process.argv[2] === '--write') {
    writeFileSync(new URL('../assets/report-template.html', import.meta.url), html);
    writeFileSync(new URL('../examples/example.md', import.meta.url), fence(html));
  } else process.stdout.write(html);
}
