import { parseArgs } from 'node:util';
import { cli, digest, json, load } from './common.mjs';
import { criterion, hostPath, preservation, validatePreservation } from './preservation.mjs';

const schema = load(new URL('../assets/assessment-schema.json', import.meta.url));
export const rubric = load(new URL('../assets/rubric.json', import.meta.url));
const known = status => status === 'PASS' || status === 'FAIL';
const ratio = (a, b) => b ? 100 * a / b : null;
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const need = (condition, reason) => { if (!condition) throw new Error(reason); };
const canonical = value => Array.isArray(value) ? value.map(canonical)
  : record(value) ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;

export function snapshotId({ id: _, ...snapshot }) {
  return digest(JSON.stringify(canonical(snapshot)));
}

function conforms(value, rule) {
  if (rule.$ref) return conforms(value, schema.$defs[rule.$ref.split('/').at(-1)]);
  if (rule.anyOf) return rule.anyOf.some(branch => conforms(value, branch));
  if (rule.enum) return rule.enum.includes(value);
  if (Object.hasOwn(rule, 'const')) return value === rule.const;
  switch (rule.type) {
    case 'boolean': return typeof value === 'boolean';
    case 'null': return value === null;
    case 'string': return typeof value === 'string' && [...value].length >= (rule.minLength ?? 0)
      && [...value].length <= (rule.maxLength ?? Infinity) && (!rule.pattern || new RegExp(rule.pattern, 'u').test(value))
      && (rule.format !== 'date-time' || (/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/u.test(value)
        && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString() === value));
    case 'integer': return Number.isSafeInteger(value) && value >= rule.minimum && value <= rule.maximum;
    case 'array': return Array.isArray(value) && value.length <= rule.maxItems && value.every(item => conforms(item, rule.items));
    case 'object': return record(value) && (rule.required ?? []).every(key => Object.hasOwn(value, key))
      && Object.entries(value).every(([key, item]) => Object.hasOwn(rule.properties ?? {}, key)
        ? conforms(item, rule.properties[key])
        : !!rule.additionalProperties && conforms(item, rule.additionalProperties));
    default: throw new Error('Unsupported assessment schema rule.');
  }
}

export function validateRubric() {
  const expected = [10, 10, 10, 10, 10, 10, 15, 5, 15, 5];
  const weights = new Map(), ids = new Set();
  for (const c of rubric.criteria) {
    need(!ids.has(c.id) && Number.isSafeInteger(c.weight) && c.weight > 0
      && ['id', 'category', 'expected', 'applicability', 'evidenceRequired', 'method', 'severity'].every(key => typeof c[key] === 'string' && c[key])
      && typeof c.critical === 'boolean', 'Invalid rubric criterion.');
    ids.add(c.id);
    weights.set(c.category, (weights.get(c.category) ?? 0) + c.weight);
  }
  need(rubric.version === 2 && JSON.stringify([...weights.values()]) === JSON.stringify(expected), 'Invalid rubric weights.');
  return ids;
}

export function validate(data) {
  need(data?.rubricVersion === rubric.version, 'Incompatible rubric version; do not compare with historical scores.');
  need(conforms(data, schema), 'Assessment does not conform to the v2 schema.');
  const ids = validateRubric();
  need(data.mode !== 'Audit' || (!data.after && !data.changes?.length), 'Audit must not contain repairs or an after snapshot.');
  need(data.mode !== 'Repair' || !data.after || data.changes?.length, 'A repair after snapshot requires an applied change ledger.');
  need(!data.changes?.length || data.after, 'Applied changes require an observed after snapshot.');
  need(!data.after || (Date.parse(data.after.capturedAt) > Date.parse(data.before.capturedAt)
    && data.after.id !== data.before.id), 'After snapshot must be distinct and later.');
  for (const phase of [data.before, data.after].filter(Boolean)) {
    need(phase.id === snapshotId(phase), 'Snapshot identity does not match its contents.');
    const evidence = new Set();
    for (const row of [...phase.findings, ...phase.verification]) {
      need(!evidence.has(row.id), 'Duplicate evidence identifier within a snapshot.');
      evidence.add(row.id);
    }
    const ensureChecks = checks => {
      for (const [id, result] of Object.entries(checks)) {
        need(ids.has(id) && id !== criterion, 'Unknown or derived-only criterion identifier.');
        need((!known(result.status) || result.evidence.length) && result.evidence.every(ref => evidence.has(ref)),
          'Evaluated criteria need valid, phase-local evidence.');
      }
    };
    ensureChecks(phase.checks);
    const paths = new Set();
    for (const file of phase.files) {
      need(hostPath(file.path) && !paths.has(file.path), 'Invalid, excluded or duplicate artifact path.');
      need(!['Confirmed outdated', 'Incompatible'].includes(file.freshness) || file.freshnessEvidence, 'Confirmed freshness finding needs evidence.');
      paths.add(file.path);
      if (file.checks) {
        ensureChecks(file.checks);
        need(!Object.entries(file.checks).some(([id, result]) => id.startsWith('behavior-') && known(result.status))
          || known(phase.behavior.status), 'Behavioral scoring requires observed behavioral evidence.');
      }
    }
    need(phase.findings.every(f => hostPath(f.path) || f.path === '.'), 'Finding path must be project-relative and in host scope.');
    need(phase.context.discovered === Object.values(phase.context.byType).reduce((a, b) => a + b, 0),
      'Discovered footprint does not match artifact-type totals.');
    need(!known(phase.behavior.status) || phase.behavior.trials > 0, 'Behavioral result requires observed trials.');
    need(!rubric.criteria.some(c => c.id.startsWith('behavior-') && known(phase.checks[c.id]?.status))
      || known(phase.behavior.status), 'Behavioral scoring requires observed behavioral evidence.');
  }
  need(!data.before.resolutions?.length, 'Baseline cannot resolve its own findings.');
  if (data.after) {
    const beforeIds = new Set(data.before.findings.map(f => f.id));
    const afterIds = new Set(data.after.findings.map(f => f.id));
    const passChecks = new Set(data.after.verification.filter(check => check.status === 'PASS').map(check => check.id));
    const resolved = new Set();
    for (const entry of data.after.resolutions ?? []) {
      need(beforeIds.has(entry.finding) && !afterIds.has(entry.finding) && !resolved.has(entry.finding)
        && passChecks.has(entry.verification), 'Finding resolution requires distinct baseline finding and passing after verification.');
      resolved.add(entry.finding);
    }
    const applicability = (checks, id) => checks[id]?.status === 'NOT_APPLICABLE';
    const stable = (a, b) => [...ids].every(id => applicability(a, id) === applicability(b, id));
    need(stable(data.before.checks, data.after.checks), 'Applicability changed; do not compare these snapshots.');
    const afterFiles = new Map(data.after.files.map(file => [file.path, file]));
    for (const file of data.before.files) {
      const after = afterFiles.get(file.path);
      if (after) need(stable(file.checks ?? {}, after.checks ?? {})
        && Object.keys(file.checks ?? {}).sort().join() === Object.keys(after.checks ?? {}).sort().join(), 'Artifact criteria changed.');
    }
  }
  need((data.changes ?? []).every(change => hostPath(change.path)), 'Change path must be project-relative and in host scope.');
  validatePreservation(data, need);
  return data;
}

export function tally(criteria, checks) {
  let applicable = 0, passed = 0, failed = 0, unknown = 0;
  const blockers = [], missingCritical = [];
  for (const c of criteria) {
    const state = checks[c.id]?.status ?? 'UNKNOWN';
    if (state === 'NOT_APPLICABLE') continue;
    applicable += c.weight;
    if (state === 'PASS') passed += c.weight;
    else if (state === 'FAIL') { failed += c.weight; if (c.critical) blockers.push(c.id); }
    else { unknown += c.weight; if (c.critical) missingCritical.push(c.id); }
  }
  const evaluated = passed + failed;
  return { applicable, evaluated, passed, failed, unknown, health: ratio(passed, evaluated),
    coverage: ratio(evaluated, applicable), verified: ratio(passed, applicable), blockers, missingCritical };
}

export function score(data) {
  validate(data);
  const instruction = preservation(data);
  const categories = [...new Set(rubric.criteria.map(c => c.category))];
  const resolved = new Set(data.after?.resolutions?.map(entry => entry.finding));
  const currentIds = new Set(data.after?.findings.map(f => f.id));
  const pending = data.after ? data.before.findings.filter(f => !resolved.has(f.id) && !currentIds.has(f.id)) : [];
  function snapshot(phase, inherited = []) {
    const checks = phase === data.after ? { ...phase.checks, [criterion]: {
      status: instruction.status, evidence: instruction.evidence,
      limitation: 'Derived from the ledger and independent verification; see Instruction Preservation.',
    } } : phase.checks;
    const overall = tally(rubric.criteria, checks);
    const critical = [...phase.findings, ...inherited].filter(f => f.severity === 'Critical').map(f => f.id);
    const value = overall.health;
    const missing = overall.missingCritical.filter(id => id !== criterion || phase === data.after || (!data.after && data.mode === 'Repair'));
    const verdict = critical.length || overall.blockers.length ? 'Blocked by critical failures'
      : missing.length ? 'Critical evidence incomplete'
        : value === null ? 'Observed health unavailable'
          : value >= 90 ? 'Excellent observed health' : value >= 75 ? 'Healthy, with improvements available'
            : value >= 60 ? 'Needs improvement' : value >= 40 ? 'Significant issues' : 'Poor observed health';
    return { overall, critical, verdict, checks, missing,
      dimensions: Object.fromEntries(categories.map(category =>
        [category, tally(rubric.criteria.filter(c => c.category === category), checks)])),
      artifacts: Object.fromEntries(phase.files.map(file =>
        [file.path, tally(rubric.criteria.filter(c => Object.hasOwn(file.checks ?? {}, c.id)), file.checks ?? {})])) };
  }
  const before = snapshot(data.before), after = data.after ? snapshot(data.after, pending) : null;
  const common = data.after ? rubric.criteria.filter(c => known(data.before.checks[c.id]?.status) && known(data.after.checks[c.id]?.status)) : [];
  return { before, after, instruction, pendingFindings: pending.map(f => f.id), commonWeight: common.reduce((sum, c) => sum + c.weight, 0),
    delta: common.length ? tally(common, data.after.checks).health - tally(common, data.before.checks).health : null,
    coverageDelta: after && before.overall.coverage !== null && after.overall.coverage !== null ? after.overall.coverage - before.overall.coverage : null };
}

if (import.meta.main) cli(() => {
  const { positionals } = parseArgs({ allowPositionals: true });
  need(positionals.length === 1, 'Usage: node score.mjs assessment.json');
  console.log(json(score(load(positionals[0]))).trimEnd());
});
