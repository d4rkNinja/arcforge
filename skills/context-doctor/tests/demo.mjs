import { writeFileSync } from 'node:fs';
import { seal } from '../scripts/assess.mjs';
import { render } from '../scripts/render-report.mjs';

export const demoDate = new Date('2026-12-07T14:20:00.000Z');
const filePath = 'skills/release-notes/SKILL.md';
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
      ...artifact(filePath, 'Skill', skillTokens), checks: { 'knowledge-links': checksForFile },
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
    ],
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
    schemaVersion: 1, rubricVersion: 1, demo: true, runId: 'example-001', project: 'Example release workspace',
    scope: 'Synthetic project fixture', runtime: { harness: 'Example CLI', version: '1.0 (fixture)', evidence: 'Illustrative identity only.' },
    mode: 'Repair', methodology: 'Synthetic paired structural checks across a fixed fixture scope.',
    before: snapshot(false), after: snapshot(true),
    changes: [{ path: filePath, problem: 'The release guide was missing from the installed skill.', action: 'Restored on-demand guide',
      reason: 'Keep optional workflow detail in a referenced resource.', evidence: 'Fixture target and relative link verified.',
      before: '1,400 estimated tokens', after: '450 estimated tokens', verification: 'Link probe passed; behavior unrun.',
      rollback: 'Restore the private baseline after checking the current fingerprint.',
      diff: '@@ -15,2 +15,2 @@\n-See the old release guide.\n+See [the release guide](references/guidance.md).'
    }],
  };
}

export const fence = html => `# ArcForge Context Doctor: complete HTML example\n\nThis generated example uses synthetic data. To render your own validated assessment, use the [report workflow](../references/report-generation.md). Do not edit this example directly.\n\n\`\`\`html\n${html.trimEnd()}\n\`\`\`\n`;

if (import.meta.main) {
  const html = render(demo(), demoDate);
  if (process.argv[2] === '--write') {
    writeFileSync(new URL('../assets/report-template.html', import.meta.url), html);
    writeFileSync(new URL('../examples/example.md', import.meta.url), fence(html));
  } else process.stdout.write(html);
}
