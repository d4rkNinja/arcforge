import { parseArgs } from 'node:util';
import { cli, digest, json, load } from './common.mjs';
import { rubric, snapshotId, validate } from './score.mjs';

export function seal(phase) {
  return { ...phase, id: snapshotId(phase) };
}

export function fromInventory(inventory) {
  if (inventory?.schemaVersion !== 1 || !Array.isArray(inventory.files) || !inventory.skipped
      || !inventory.context || !Array.isArray(inventory.limitations)) throw new Error('Expected v1 inventory.');
  const verification = [
    { id: 'scan', check: 'Static inventory', status: Object.values(inventory.skipped).some(Boolean) ? 'UNKNOWN' : 'PASS',
      evidence: `Discovered ${inventory.files.length} candidate artifacts. Link, unreadable and unsafe path skips: ${inventory.skipped.linked}, ${inventory.skipped.unreadable}, ${inventory.skipped.unsafePath}. Traversal limit reached: ${inventory.skipped.traversalLimit}.` },
    ...['Full YAML frontmatter', 'Reference and anchor integrity', 'Runtime discovery', 'Independent installation', 'Security regression', 'Behavioral evaluation'].map((check, index) =>
      ({ id: `unrun-${index}`, check, status: 'UNKNOWN', evidence: 'Not run by the static inventory tool.' })),
  ];
  const findings = [];
  const files = inventory.files.map(original => {
    const file = { ...original };
    const checks = {};
    const seen = new Set();
    const add = (subject, location, evidence, criterion) => {
      const key = `${subject}:${location}`;
      if (seen.has(key)) return;
      seen.add(key);
      const id = `F-${digest(`${file.path}:${subject}:${location}`).slice(0, 20)}`;
      findings.push({ id, severity: 'Medium', title: subject, path: file.path, location, scope: file.scope, evidence,
        impact: 'The candidate may not be usable as written.', recommendation: 'Verify the effective path or metadata and repair only if applicable.',
        limitation: 'Detected structurally; runtime behavior not tested.', kind: 'Structural' });
      const existing = checks[criterion];
      checks[criterion] = { status: 'FAIL', evidence: [...(existing?.evidence ?? []), id].slice(0, 40), limitation: 'Candidate artifact, not a runtime test.' };
    };
    if (file.type === 'Skill') {
      if (file.validation.status === 'FAIL') add('Invalid skill metadata', 'Frontmatter', file.validation.reason, 'skill-metadata');
      else checks['skill-metadata'] = { status: 'UNKNOWN', evidence: [], limitation: 'Full YAML and runtime discovery not verified.' };
    }
    if (file.references) {
      for (const ref of file.references.filter(ref => ref.status === 'Missing target')) {
        add('Unresolved local reference', `Line ${ref.line}`, 'An inline link target is absent from the scanned tree.', 'knowledge-links');
      }
      checks['knowledge-links'] ??= { status: 'UNKNOWN', evidence: [], limitation: 'Complete Markdown, anchors and package installation not verified.' };
    }
    if (Object.keys(checks).length) file.checks = checks;
    return file;
  });
  const checks = { 'context-measurement': { status: 'PASS', evidence: ['scan'], limitation: 'Footprint disclosed as static; runtime and cost unmeasured.' } };
  for (const criterion of ['skill-metadata', 'knowledge-links']) {
    const refs = files.flatMap(f => f.checks?.[criterion]?.evidence ?? []).slice(0, 40);
    if (refs.length) checks[criterion] = { status: 'FAIL', evidence: refs, limitation: 'Observed candidate artifact failures; confirm applicability.' };
  }
  return seal({ capturedAt: inventory.capturedAt, files, context: inventory.context, checks, findings, verification,
    behavior: { status: 'UNKNOWN', summary: 'No live model trials were run.' }, limitations: inventory.limitations });
}

if (import.meta.main) cli(() => {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    project: { type: 'string', default: 'Local project' }, run: { type: 'string', default: 'local-audit' }, seal: { type: 'boolean' },
    harness: { type: 'string', default: 'Unknown' }, 'runtime-evidence': { type: 'string', default: 'Not established.' },
  } });
  if (positionals.length !== 1) throw new Error('Usage: node assess.mjs inventory.json [--project name] [--run id], or --seal draft.json');
  const inventory = load(positionals[0]);
  if (values.seal) {
    const draft = { ...inventory, before: seal(inventory.before), ...(inventory.after ? { after: seal(inventory.after) } : {}) };
    console.log(json(validate(draft)).trimEnd());
    return;
  }
  console.log(json(validate({ schemaVersion: 2, rubricVersion: rubric.version, runId: values.run, project: values.project,
    scope: inventory.scope, mode: 'Audit', runtime: { harness: values.harness, evidence: values['runtime-evidence'] },
    methodology: 'Static candidate inventory and inline reference probe; not a semantic or runtime audit.',
    before: fromInventory(inventory) })).trimEnd());
});
