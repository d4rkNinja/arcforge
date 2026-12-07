import { parseArgs } from 'node:util';
import { cli, digest, json, load } from './common.mjs';
import { rubric, rubricFor, score, snapshotId, structuralProbe, validate } from './score.mjs';
import { evaluate, summarizeExecution } from './assessment-v4.mjs';
import { collect, inspectionQueue, reconcile, registerObservation, verificationRows } from './diagnostics.mjs';
import { scan } from './scan.mjs';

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
      const metadata = criterion === 'skill-metadata';
      findings.push({ id, severity: 'Medium', title: subject, path: file.path, location, scope: file.scope, evidence,
        impact: metadata ? 'The intended harness can reject the skill or fail to discover it.' : 'A reader following this link cannot reach the target.',
        recommendation: metadata ? 'Correct the flagged metadata field or its mismatch with the directory name.'
          : 'Confirm the intended target and restore the resource or update this relative link to its verified destination.',
        retain: metadata ? 'Retain the skill’s intended activation scope and required instructions.' : 'Retain access to any mandatory guidance at the point where it applies.',
        recheck: metadata ? 'Rerun metadata validation and check discovery in the intended harness.' : 'Resolve the corrected path from this file and verify it leads to the intended guidance.',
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

export function adaptiveSnapshot(inventory, phase = 'before', version = 4) {
  const snapshot = fromInventory(inventory);
  const diagnostics = collect(inventory, rubricFor(version), phase);
  const passed = new Set(diagnostics.registry.filter(row => row.result === 'PASS').map(row => row.id));
  const findings = snapshot.findings.map(finding => ({ ...finding,
    criterion: finding.title === 'Invalid skill metadata' ? 'skill-metadata' : 'knowledge-links' }));
  const files = snapshot.files.map(file => {
    const checks = { ...file.checks };
    if (file.type === 'Skill' && file.validation.status === 'PASS' && passed.has('CD-skill')) {
      checks['skill-metadata'] = { status: 'PASS', evidence: ['CD-skill'], limitation: 'Simple portable frontmatter and directory name; not observed activation.' };
    }
    if (passed.has('CD-links') && file.references?.some(ref => ref.status === 'Present') && !file.referencesTruncated
      && file.references.every(ref => ['Present', 'External unverified'].includes(ref.status))) {
      checks['knowledge-links'] = { status: 'PASS', evidence: ['CD-links'],
        limitation: 'Supported local targets resolved for this artifact; external URLs not checked.' };
    }
    return Object.keys(checks).length ? { ...file, checks } : file;
  });
  const ids = { 'knowledge-links': 'KI-01', 'skill-metadata': 'SK-02' };
  if (version === 4) {
    for (const f of findings) f.criterion = ids[f.criterion];
    for (const f of files) if (f.checks) f.checks = Object.fromEntries(Object.entries(f.checks).map(([id,v]) => [ids[id],v]));
    for (const config of inventory.diagnostics?.configurationChecks ?? []) if (config.status === 'FAIL') {
      findings.push({ id: `F-${digest(`configuration:${config.path}`).slice(0, 20)}`, criterion: 'RT-03', kind: 'Structural',
        severity: 'Medium', path: config.path, location: 'JSON document', title: 'Unreadable configuration syntax',
        scope: 'Recognized project configuration', evidence: 'The strict parser rejected the document or its top-level shape.',
        limitation: 'Does not establish effective runtime policy. Confirm whether this harness accepts a different syntax.',
        impact: 'A harness expecting a JSON object may reject the project settings.',
        recommendation: 'Check the documented format, then repair the syntax or top-level shape if strict JSON is required.',
        retain: 'Keep permission and hook semantics unchanged while correcting the format.',
        recheck: 'Validate the repaired document against the documented local configuration format without running its entries.' });
    }
  }
  return reconcileSnapshot({ ...snapshot, files, findings, diagnostics, verification: [] }, 'Audit', version);
}

export function reconcileSnapshot(snapshot, mode, version = 4, focusedScope) {
  const { diagnostics } = snapshot;
  const records = verificationRows(diagnostics.registry);
  const ids = new Set(records.map(row => row.id));
  const definition = rubricFor(version);
  return seal({ ...snapshot, checks: version === 4 ? evaluate(diagnostics, definition, mode, undefined, false, focusedScope).checks : reconcile(diagnostics, definition, mode),
    verification: [...snapshot.verification.filter(row => !ids.has(row.id)), ...records] });
}

export function sealAssessment(draft, { observations = [], complete = false } = {}) {
  if (!Array.isArray(observations)) throw new Error('Expected an array of inspection receipts.');
  if (observations.length) {
    if (draft.rubricVersion !== 4) throw new Error('Inspection receipts require a v4 assessment.');
    draft = structuredClone(draft);
    for (const { phase = 'before', ...receipt } of observations) {
      if (!['before', 'after'].includes(phase) || !draft[phase]) throw new Error('Receipt requires an existing assessment phase.');
      registerObservation(draft[phase], rubric, phase, receipt);
    }
  }
  const adaptive = draft.rubricVersion >= 3;
  const prepare = snapshot => adaptive ? reconcileSnapshot(snapshot, draft.mode, draft.rubricVersion, draft.focusedScope) : seal(snapshot);
  const before = prepare(draft.before);
  let after = draft.after ? prepare(draft.after) : null;
  if (adaptive && after) {
    const currentIds = new Set(after.findings.map(f => f.id));
    const resolutions = new Map((after.resolutions ?? []).map(row => [row.finding, row]));
    const files = new Map(after.files.map(f => [f.path, f]));
    const records = new Map(after.diagnostics.registry.map(row => [row.id, row]));
    for (const f of before.findings) {
      const check = structuralProbe(f, files.get(f.path), draft.rubricVersion);
      if (check && !currentIds.has(f.id) && files.get(f.path)?.sha256
        && records.get(check)?.result === 'PASS') {
        resolutions.set(f.id, { finding: f.id, verification: check });
      }
    }
    after = seal({ ...after, resolutions: [...resolutions.values()] });
  }
  const result = validate({ ...draft, before, ...(after ? { after } : {}) });
  if (complete) {
    const stats = score(result);
    const current = stats.after ?? stats.before;
    const { pending } = summarizeExecution(current.atomic ?? current.checks);
    if (pending.length) throw new Error(`Incomplete diagnostic work: ${pending.join(', ')}. Run --pending for the inspection queue.`);
  }
  return result;
}

if (import.meta.main) cli(() => {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    project: { type: 'string', default: 'Local project' }, run: { type: 'string', default: 'local-audit' }, seal: { type: 'boolean' },
    harness: { type: 'string', default: 'Unknown' }, 'runtime-evidence': { type: 'string', default: 'Not established.' },
    root: { type: 'string' }, only: { type: 'string', multiple: true }, 'trusted-git': { type: 'boolean' },
    phase: { type: 'string', default: 'before' }, pending: { type: 'boolean' }, complete: { type: 'boolean' },
    observations: { type: 'string', multiple: true },
  } });
  if (positionals.length > 1 || (values.root && positionals.length) || (values.seal && positionals.length !== 1)
    || (!values.seal && (values.pending || values.complete || values.observations))
    || (values.pending && values.complete) || !['before', 'after'].includes(values.phase))
    throw new Error('Usage: node assess.mjs [inventory.json | --root path] [--phase before|after], or --seal draft.json [--observations receipts.json] [--pending | --complete]');
  if (values.seal) {
    const lists = (values.observations ?? []).map(path => load(path));
    if (!lists.every(Array.isArray)) throw new Error('Expected an array of inspection receipts in each input.');
    const result = sealAssessment(load(positionals[0]), { observations: lists.flat(), complete: values.complete });
    if (values.pending) {
      const latest = result.after ?? result.before;
      if (result.rubricVersion !== 4) throw new Error('The inspection queue requires a v4 assessment.');
      const stats = score(result);
      const states = (stats.after ?? stats.before).atomic;
      console.log(json(inspectionQueue(latest, rubric, result.mode, result.focusedScope)
        .filter(row => states[row.check].status === 'UNKNOWN')).trimEnd());
    } else console.log(json(result).trimEnd());
    return;
  }
  const inventory = positionals.length ? load(positionals[0]) : scan(values.root ?? '.', { only: values.only, includeGit: values['trusted-git'] });
  const snapshot = adaptiveSnapshot(inventory, values.phase);
  if (values.phase === 'after') {
    console.log(json(snapshot).trimEnd());
    return;
  }
  console.log(json(validate({ schemaVersion: rubric.version, rubricVersion: rubric.version, runId: values.run, project: values.project,
    scope: inventory.scope, mode: 'Audit', runtime: { harness: values.harness, evidence: values['runtime-evidence'] },
    methodology: 'Capability-aware local checks and registered observations; semantic and runtime conclusions require their own evidence.',
    before: snapshot })).trimEnd());
});
