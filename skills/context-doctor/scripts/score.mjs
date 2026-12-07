import { parseArgs } from 'node:util';
import { cli, digest, json, load } from './common.mjs';
import { criterion, hostPath, preservation, validatePreservation } from './preservation.mjs';
import { capabilities, reconcile, verificationRows } from './diagnostics.mjs';
import { atomsFor, evaluate } from './assessment-v4.mjs';

const schema = load(new URL('../assets/assessment-schema.json', import.meta.url));
export const rubric = load(new URL('../assets/rubric.json', import.meta.url));
export const legacyRubric = load(new URL('../assets/rubric-v3.json', import.meta.url));
export const rubricFor = version => version === 4 ? rubric : legacyRubric;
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

export function validateRubric(definition = rubric) {
  const expected = [10, 10, 10, 10, 10, 10, 15, 5, 15, 5];
  const weights = new Map(), ids = new Set();
  for (const c of definition.criteria) {
    need(!ids.has(c.id) && Number.isSafeInteger(c.weight) && c.weight > 0
      && ['id', 'category', 'expected', 'applicability', 'evidenceRequired', 'method', 'severity'].every(key => typeof c[key] === 'string' && c[key])
      && typeof c.critical === 'boolean', 'Invalid rubric criterion.');
    ids.add(c.id);
    weights.set(c.category, (weights.get(c.category) ?? 0) + c.weight);
    if (definition.version === 4) need(c.atoms.length && new Set(c.atoms.map(a => a.id)).size === c.atoms.length
      && c.atoms.every(a => a.weight > 0 && a.types.length)
      && Math.abs(c.atoms.reduce((sum, a) => sum + a.weight, 0) - c.weight) < 1e-10, 'Invalid atomic weights.');
  }
  need(JSON.stringify([...weights.values()]) === JSON.stringify(expected), 'Invalid rubric weights.');
  if (definition.version === 4) {
    const { version, configurationMethods, runtimeMethods } = definition.views;
    const methods = [...configurationMethods, ...runtimeMethods];
    need(version === 1 && methods.length === new Set(methods).size
      && atomsFor(definition.criteria).every(a => methods.includes(a.method)), 'Invalid evidence views.');
  }
  return ids;
}

export function validate(data) {
  need([2, 3, 4].includes(data?.rubricVersion) && data.schemaVersion === data.rubricVersion,
    'Incompatible rubric version; do not compare with historical scores.');
  need(conforms(data, schema), 'Assessment does not conform to the assessment schema.');
  const rubric = rubricFor(data.rubricVersion);
  const ids = validateRubric(rubric);
  const v4 = data.rubricVersion === 4;
  const adaptive = data.rubricVersion >= 3;
  const atomicDefinitions = new Map(v4 ? atomsFor(rubric.criteria).map(a => [a.id, a]) : []);
  const definitions = new Map(rubric.criteria.map(c => [c.id, c]));
  if (data.focusedScope) {
    const excluded = Object.keys(data.focusedScope.excluded);
    need(v4 && excluded.length > 0 && excluded.length < atomicDefinitions.size
      && excluded.every(id => atomicDefinitions.has(id))
      && (!data.changes?.length || !excluded.some(id => /^(IN-03|IN-04|SG-0[1-3]|BE-04|MA-03)\./.test(id))),
    'Focused scope requires explicit atom IDs and cannot exclude repair safety gates.');
  }
  need(data.mode !== 'Audit' || (!data.after && !data.changes?.length), 'Audit must not contain repairs or an after snapshot.');
  need(data.mode !== 'Repair' || !data.after || data.changes?.length, 'A repair after snapshot requires an applied change ledger.');
  need(!data.changes?.length || data.after, 'Applied changes require an observed after snapshot.');
  need(!data.after || (Date.parse(data.after.capturedAt) > Date.parse(data.before.capturedAt)
    && data.after.id !== data.before.id), 'After snapshot must be distinct and later.');
  for (const phase of [data.before, data.after].filter(Boolean)) {
    need(phase.id === snapshotId(phase), 'Snapshot identity does not match its contents.');
    need(Boolean(phase.diagnostics) === adaptive, 'Adaptive evidence registry is required for v3 and v4 assessments.');
    if (adaptive) {
      const { profile, registry } = phase.diagnostics;
      if (v4) {
        need(profile.skills.state !== 'OUT_OF_SCOPE', 'Use assessment-level focused scope to declare exclusions.');
        const trialCount = phase.diagnostics.repeatedTrials?.reduce((sum, t) => sum + t.length, 0);
        need(trialCount === undefined || (trialCount > 0 && trialCount <= phase.behavior.trials),
          'Repeated trials must refer to observed behavioral trials.');
        const digestScan = registry.find(r => r.id === 'CD-scan' && r.method === 'static');
        need(profile.skills.state !== 'ABSENT' || (!phase.files.some(file => file.type === 'Skill')
          && digestScan?.result === 'PASS'), 'Skill absence requires a completed inventory without skill candidates.');
        need(!['REQUIRED_BUT_MISSING', 'UNSUPPORTED'].includes(profile.skills.state)
          || registry.some(row => row.criterionIds.length === 0 && row.result === 'PASS'
            && row.observations.skillsState === profile.skills.state && row.evidenceReferences?.length
            && ['runtime', 'semantic', 'independent-review'].includes(row.method)),
        'Skill requirements and runtime limitations need supporting evidence.');
      }
      const sources = new Set([...registry.map(row => row.id), ...phase.verification.map(row => row.id),
        ...phase.findings.map(row => row.id), ...phase.files.map(file => file.path)]);
      need(Object.keys(profile).length === capabilities.length && capabilities.every(key => Object.hasOwn(profile, key)),
        'Capability profile is incomplete.');
      for (const row of registry) {
        need(row.phase === (phase === data.before ? 'baseline' : 'after')
          && (row.artifact === '.' || hostPath(row.artifact)) && (row.result === 'UNKNOWN') === Boolean(row.reason)
          && (row.result === 'UNKNOWN' || Object.keys(row.observations).length > 0),
        'Evidence requires a phase-local scope, timestamp and applicable reason.');
        if (v4) need(Date.parse(row.verifiedAt) >= Date.parse(phase.capturedAt)
          && (phase !== data.before || !data.after || Date.parse(row.verifiedAt) < Date.parse(data.after.capturedAt))
          && (row.evidenceReferences ?? []).every(ref => ref !== row.id && sources.has(ref)),
        'Evidence requires phase-local source references and timestamp.');
        need(row.criterionIds.length <= 1 && row.criterionIds.every(id => {
          const c = definitions.get(id);
          if (v4) {
            const atom = atomicDefinitions.get(`${id}.${row.checkId}`);
            const methods = { STATIC_MEASUREMENT: ['static'], DETERMINISTIC_VALIDATION: ['static', 'trusted-test'],
              SEMANTIC_INSPECTION: ['semantic'], RUNTIME_OBSERVATION: ['runtime'],
              BEHAVIORAL_TRIAL: ['behavioral'], INDEPENDENT_REVIEW: ['independent-review'],
              USER_CONFIRMED_REQUIREMENT: ['semantic'] };
            return atom && id !== 'IN-04' && row.basis && row.sampleSize !== undefined && row.evidenceReferences?.length
              && methods[row.evidenceType]?.includes(row.method)
              && (atom.types.includes(row.evidenceType)
                || (id === 'SG-01' && ['SEMANTIC_INSPECTION', 'USER_CONFIRMED_REQUIREMENT'].includes(row.evidenceType) && row.result !== 'PASS'))
              && (row.evidenceType !== 'BEHAVIORAL_TRIAL' || row.result === 'UNKNOWN'
                || (row.sampleSize > 0 && row.sampleSize <= phase.behavior.trials
                  && (atom.metric !== 'success' || row.observations.validTrials === row.sampleSize || row.result === 'FAIL')
                  && (atom.metric !== 'reliability' || row.sampleSize === phase.diagnostics.repeatedTrials?.flat().length || row.result === 'FAIL')));
          }
          if (!c || c.strategy === 'preservation') return false;
          if (row.method === c.strategy) return c.strategy !== 'behavioral' || row.result === 'UNKNOWN' || phase.behavior.trials > 0;
          if (row.method === 'trusted-test') return c.strategy === 'static' || id === 'maintenance-recovery';
          if (row.method === 'independent-review') return c.strategy === 'semantic';
          return id === 'security-authority' && row.method === 'semantic' && row.result !== 'PASS';
        }), 'Evidence method does not satisfy its registered criterion.');
      }
      const expected = v4 ? evaluate(phase.diagnostics, rubric, data.mode, undefined, false, data.focusedScope).checks : reconcile(phase.diagnostics, rubric, data.mode);
      const verifications = new Map(phase.verification.map(row => [row.id, row]));
      need(verificationRows(registry).every(row => JSON.stringify(canonical(row)) === JSON.stringify(canonical(verifications.get(row.id)))),
        'Registered evidence must match verification records.');
      need(JSON.stringify(canonical(expected)) === JSON.stringify(canonical(phase.checks)), 'Reconcile registered observations before scoring.');
    }
    const evidence = new Set();
    for (const row of [...phase.findings, ...phase.verification]) {
      need(!evidence.has(row.id), 'Duplicate evidence identifier within a snapshot.');
      evidence.add(row.id);
    }
    const ensureChecks = checks => {
      for (const [id, result] of Object.entries(checks)) {
        need(ids.has(id) && id !== criterion && id !== 'IN-04', 'Unknown or derived-only criterion identifier.');
        need((!known(result.status) || result.evidence.length || (adaptive && checks === phase.checks && result.status === 'FAIL'))
          && result.evidence.every(ref => evidence.has(ref)),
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
    need(phase.findings.every(f => !f.criterion || ids.has(f.criterion)), 'Finding references an unknown criterion.');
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
    const baselineFindings = new Map(data.before.findings.map(f => [f.id, f]));
    const records = new Map(data.after.diagnostics?.registry.map(row => [row.id, row]));
    const inspected = new Set(data.after.files.filter(f => f.sha256).map(f => f.path));
    const resolved = new Set();
    for (const entry of data.after.resolutions ?? []) {
      need(beforeIds.has(entry.finding) && !afterIds.has(entry.finding) && !resolved.has(entry.finding)
        && passChecks.has(entry.verification), 'Finding resolution requires distinct baseline finding and passing after verification.');
      if (adaptive) {
        const finding = baselineFindings.get(entry.finding);
        const row = records.get(entry.verification);
        const matchingProbe = structuralProbe(finding, data.after.files.find(f => f.path === finding.path), data.rubricVersion) === entry.verification
          && inspected.has(finding.path);
        const targeted = row?.artifact === finding.path && row.observations.finding === finding.id;
        need(row?.result === 'PASS' && (matchingProbe || targeted)
          && (!finding.criterion || row.criterionIds.includes(finding.criterion)),
        'Finding closure needs relevant after-phase evidence.');
      }
      resolved.add(entry.finding);
    }
    const applicability = (checks, id) => checks[id]?.status === 'NOT_APPLICABLE';
    const stable = (a, b) => [...ids].every(id => applicability(a, id) === applicability(b, id));
    need(adaptive || stable(data.before.checks, data.after.checks), 'Applicability changed; do not compare these snapshots.');
    const afterFiles = new Map(data.after.files.map(file => [file.path, file]));
    for (const file of data.before.files) {
      const after = afterFiles.get(file.path);
      if (after && !adaptive) need(stable(file.checks ?? {}, after.checks ?? {})
        && Object.keys(file.checks ?? {}).sort().join() === Object.keys(after.checks ?? {}).sort().join(), 'Artifact criteria changed.');
    }
  }
  need((data.changes ?? []).every(change => hostPath(change.path)), 'Change path must be project-relative and in host scope.');
  validatePreservation(data, need);
  return data;
}

export function tally(criteria, checks) {
  let applicable = 0, passed = 0, failed = 0, unknown = 0, notApplicable = 0;
  const blockers = [], missingCritical = [];
  for (const c of criteria) {
    const state = checks[c.id]?.status ?? 'UNKNOWN';
    if (state === 'NOT_APPLICABLE') { notApplicable += c.weight; continue; }
    applicable += c.weight;
    const outcome = checks[c.id];
    if (typeof outcome?.value === 'number' && known(state)) {
      passed += c.weight * outcome.value;
      failed += c.weight * (1 - outcome.value);
      if ((c.critical || outcome.criticalFailure) && state === 'FAIL') blockers.push(c.id);
    }
    else if (state === 'PASS') passed += c.weight;
    else if (state === 'FAIL') { failed += c.weight; if (c.critical || outcome?.criticalFailure) blockers.push(c.id); }
    else { unknown += c.weight; if (c.critical) missingCritical.push(c.id); }
  }
  const evaluated = passed + failed;
  return { applicable, evaluated, passed, failed, unknown, notApplicable, health: ratio(passed, evaluated),
    coverage: ratio(evaluated, applicable), verified: ratio(passed, applicable), upper: ratio(passed + unknown, applicable), blockers, missingCritical };
}

export function score(data) {
  validate(data);
  const rubric = rubricFor(data.rubricVersion);
  const instruction = preservation(data);
  const categories = [...new Set(rubric.criteria.map(c => c.category))];
  const resolved = new Set(data.after?.resolutions?.map(entry => entry.finding));
  const currentIds = new Set(data.after?.findings.map(f => f.id));
  const pending = data.after ? data.before.findings.filter(f => !resolved.has(f.id) && !currentIds.has(f.id)) : [];
  const adaptive = data.rubricVersion >= 3;
  const v4 = data.rubricVersion === 4;
  const atoms = v4 ? atomsFor(rubric.criteria) : null;
  function snapshot(phase, inherited = []) {
    const assessed = v4 ? evaluate(phase.diagnostics, rubric, data.mode, instruction, phase === data.after, data.focusedScope) : null;
    const checks = v4 ? { ...assessed.checks, 'IN-04': assessed.atomic['IN-04.ledger'] } : phase === data.after ? { ...phase.checks, [criterion]: {
      status: instruction.status, evidence: instruction.evidence,
      limitation: 'Derived from the ledger and independent verification; see Instruction Preservation.',
      ...(adaptive && instruction.status === 'UNKNOWN' ? { reason: 'INSUFFICIENT_EVIDENCE' } : {}),
    } } : adaptive ? { ...phase.checks, [criterion]: data.mode === 'Audit' ? {
      status: 'NOT_APPLICABLE', evidence: [], limitation: 'No instruction restructuring in read-only audit.',
    } : { status: 'UNKNOWN', evidence: [], limitation: 'Baseline frozen; verify the candidate after repair.', reason: 'INSUFFICIENT_EVIDENCE' } }
      : phase.checks;
    const weights = atoms ?? rubric.criteria;
    const outcomes = assessed?.atomic ?? checks;
    const overall = tally(weights, outcomes);
    const views = v4 ? Object.fromEntries([
      ['configuration', rubric.views.configurationMethods], ['runtime', rubric.views.runtimeMethods],
    ].map(([view, methods]) => {
      const subset = atoms.filter(a => methods.includes(a.method));
      return [view, { version: rubric.views.version, methods, checks: subset.map(a => a.id), ...tally(subset, outcomes) }];
    })) : null;
    const critical = [...phase.findings, ...inherited].filter(f => f.severity === 'Critical').map(f => f.id);
    const value = overall.health;
    const missing = overall.missingCritical.filter(id => id !== criterion || phase === data.after || (!data.after && data.mode === 'Repair'));
    const verdict = v4 ? critical.length || overall.blockers.length ? 'BLOCKED'
      : missing.length ? 'CRITICAL_EVIDENCE_INCOMPLETE'
        : overall.unknown > 0 ? 'PARTIALLY_VERIFIED' : overall.failed > 0 ? 'NEEDS_IMPROVEMENT' : 'VERIFIED_WITHIN_SCOPE'
      : critical.length || overall.blockers.length ? 'Blocked by critical failures'
      : missing.length ? 'Critical evidence incomplete'
        : value === null ? 'Observed health unavailable'
          : value >= 90 ? 'Excellent observed health' : value >= 75 ? 'Healthy, with improvements available'
            : value >= 60 ? 'Needs improvement' : value >= 40 ? 'Significant issues' : 'Poor observed health';
    const incomplete = adaptive && Object.values(outcomes).some(check => check.reason === 'CHECK_NOT_EXECUTED');
    return { overall, views, critical, ...assessed, verdict: !v4 && incomplete && !critical.length && !overall.blockers.length
      ? 'Diagnostic execution incomplete' : verdict, checks, missing, incomplete,
      dimensions: Object.fromEntries(categories.map(category =>
        [category, tally(weights.filter(c => c.category === category), outcomes)])),
      artifacts: Object.fromEntries(phase.files.map(file =>
        [file.path, tally(rubric.criteria.filter(c => Object.hasOwn(file.checks ?? {}, c.id)), file.checks ?? {})])) };
  }
  const before = snapshot(data.before), after = data.after ? snapshot(data.after, pending) : null;
  if (v4) {
    const basis = data.before.diagnostics.comparisonBasis;
    const comparable = after && !!basis && basis === data.after.diagnostics.comparisonBasis
      && (data.demo || (data.runtime.version && data.runtime.model && data.runtime.harness !== 'Unknown'));
    const common = comparable ? atoms.filter(a => {
      const b = before.atomic[a.id], n = after.atomic[a.id];
      return known(b.status) && known(n.status) && b.applicability === n.applicability
        && b.provenance === n.provenance && b.observedMethod === n.observedMethod && b.basis && b.basis === n.basis;
    }) : [];
    const commonWeight = common.reduce((sum, a) => sum + a.weight, 0);
    const old = tally(common, before.atomic), next = tally(common, after?.atomic ?? {});
    const excluded = state => state.status === 'NOT_APPLICABLE';
    const applicabilityChanges = after ? atoms.filter(a => before.atomic[a.id].applicability !== after.atomic[a.id].applicability).map(a => a.id) : [];
    const frozen = after ? atoms.filter(a => !excluded(before.atomic[a.id])) : [];
    const frozenAfter = after ? tally(frozen, Object.fromEntries(frozen.filter(a => !excluded(after.atomic[a.id])).map(a => [a.id, after.atomic[a.id]]))) : null;
    const relative = (a,b) => a > 0 && b !== null && b !== undefined ? (a-b)/a : null;
    const p = before.measurements.performance, q = after?.measurements.performance;
    return { before, after, instruction, applicabilityChanges, frozenAfter, commonWeight, comparableBefore: old.health, comparableAfter: next.health,
      commonCoverage: ratio(commonWeight, before.overall.applicable), comparisonEstablished: !!comparable,
      pendingFindings: pending.map(f => f.id), delta: commonWeight ? next.health - old.health : null,
      coverageDelta: comparable && !applicabilityChanges.length && before.overall.coverage !== null && after.overall.coverage !== null
        ? after.overall.coverage - before.overall.coverage : null,
      performanceChange: comparable && common.some(a => a.id === 'CE-03.telemetry') && p && q ? {
        cost: relative(p.costPerSuccessMicrounits, q.costPerSuccessMicrounits), tokens: relative(p.tokensPerSuccess, q.tokensPerSuccess),
        latency: relative(p.medianLatencyMs, q.medianLatencyMs),
      } : null };
  }
  const common = data.after ? rubric.criteria.filter(c => known(data.before.checks[c.id]?.status) && known(data.after.checks[c.id]?.status)) : [];
  const applicabilityChanges = adaptive && after ? rubric.criteria.filter(c =>
    (before.checks[c.id].status === 'NOT_APPLICABLE') !== (after.checks[c.id].status === 'NOT_APPLICABLE')).map(c => c.id) : [];
  const frozen = adaptive && after ? rubric.criteria.filter(c => before.checks[c.id].status !== 'NOT_APPLICABLE') : [];
  const frozenChecks = Object.fromEntries(frozen.filter(c => after.checks[c.id].status !== 'NOT_APPLICABLE').map(c => [c.id, after.checks[c.id]]));
  return { before, after, instruction, applicabilityChanges, frozenAfter: adaptive && after ? tally(frozen, frozenChecks) : null,
    pendingFindings: pending.map(f => f.id), commonWeight: common.reduce((sum, c) => sum + c.weight, 0),
    delta: common.length ? tally(common, data.after.checks).health - tally(common, data.before.checks).health : null,
    coverageDelta: after && !applicabilityChanges.length && before.overall.coverage !== null && after.overall.coverage !== null
      ? after.overall.coverage - before.overall.coverage : null };
}

const severity = ['Critical', 'High', 'Medium', 'Low', 'Informational'];

export function conclude(data, scored = score(data)) {
  const current = scored.after ?? scored.before;
  const snapshot = data.after ?? data.before;
  const definition = rubricFor(data.rubricVersion);
  const pending = new Set(scored.pendingFindings);
  const findings = [...snapshot.findings, ...data.before.findings.filter(f => pending.has(f.id))]
    .sort((a, b) => severity.indexOf(a.severity) - severity.indexOf(b.severity));
  const actionable = findings.filter(f => f.severity !== 'Informational');
  const configuration = current.views?.configuration;
  const atoms = new Map(current.atomic ? atomsFor(definition.criteria).map(a => [a.id, a]) : []);
  const title = id => {
    const atom = atoms.get(id);
    const criterion = definition.criteria.find(c => c.id === (atom?.criterion ?? id));
    return criterion ? `${criterion.expected}${atom ? ` (${atom.id.split('.')[1]})` : ''}` : id;
  };
  const results = current.atomic ?? current.checks;
  const blockers = current.overall.blockers.map(title);
  const missing = current.missing.map(title);
  const configFailures = (configuration?.checks ?? []).filter(id => results[id].status === 'FAIL');
  const configurationFindings = actionable.filter(f => f.kind !== 'Behavioral');
  const verdict = current.critical.length || blockers.length ? 'BLOCKED'
    : missing.length ? 'CRITICAL VERIFICATION REQUIRED'
      : configurationFindings.length || configFailures.length ? 'IMPROVEMENTS RECOMMENDED'
        : configuration?.evaluated > 0 && configuration.unknown === 0 && !current.incomplete
          ? 'CONFIGURATION VERIFIED WITHIN SCOPE' : 'INSUFFICIENT EVIDENCE';
  const regression = current.atomic?.['BE-04.regression']?.status === 'FAIL';
  const behavioralAtoms = [...atoms.values()].filter(a => a.method === 'behavioral' && results[a.id].status !== 'NOT_APPLICABLE');
  const behavior = regression ? 'Regression detected' : !snapshot.behavior.trials ? 'Not measured'
    : (current.atomic ? behavioralAtoms.length > 0 && behavioralAtoms.every(a => results[a.id].status === 'PASS')
      && current.measurements.reliability?.k >= 5 : snapshot.behavior.status === 'PASS')
      ? 'Verified within tested scope' : 'Limited trials';
  const strengths = (configuration?.checks ?? []).filter(id => results[id].status === 'PASS')
    .sort((a, b) => Number(Boolean(atoms.get(b).critical)) - Number(Boolean(atoms.get(a).critical)))
    .slice(0, 2).map(title);
  const changes = data.changes ?? [];
  const state = verdict === 'BLOCKED' ? `A confirmed critical failure prevents sign-off: ${[...actionable.filter(f => f.severity === 'Critical').map(f => f.title), ...blockers].slice(0, 3).join('; ')}.`
    : missing.length ? `${configuration?.evaluated > 0 && configuration.unknown === 0 && configuration.failed === 0
      ? 'Configuration checks passed within scope, but essential verification is missing.'
      : 'Essential verification is missing.'} The available evidence does not support safety or repair sign-off.`
      : configurationFindings.length || configFailures.length ? 'The inspection confirmed configuration issues worth addressing.'
        : verdict === 'CONFIGURATION VERIFIED WITHIN SCOPE' ? 'The applicable configuration checks passed within the inspected scope.'
          : 'The available configuration evidence does not support a full judgment.';
  const next = verdict === 'BLOCKED' ? 'Do not sign off until the critical failures are corrected and independently rechecked.'
    : current.incomplete ? 'Finish the outstanding safe checks before completing this audit.'
      : missing.length ? 'Keep current safeguards in place and obtain the essential verification listed above before signing off.'
        : configurationFindings.length || configFailures.length ? 'Address the confirmed issues in priority order and rerun the checks that found them.'
          : verdict === 'CONFIGURATION VERIFIED WITHIN SCOPE' ? 'Retain the current configuration. No configuration change is supported by the findings.'
            : 'Retain the current configuration unless further evidence identifies a specific change.';
  return { verdict, behavior, blockers, missing, actionable, findings, configFailures: configFailures.map(title), strengths, state,
    changeSummary: changes.length ? `${changes.length} applied change${changes.length === 1 ? '' : 's'} recorded. Instruction preservation: ${scored.instruction.status}.`
      : 'No configuration files were modified.', next };
}

export function structuralProbe(finding, file, version) {
  if (finding.kind !== 'Structural' || !file?.sha256) return null;
  if (version !== 4) return { 'knowledge-links': 'CD-links', 'skill-metadata': 'CD-skill' }[finding.criterion] ?? null;
  // A missing link can disappear from scan output just by deleting it. Closing it
  // needs a targeted after observation, not a project-wide green link check.
  return finding.criterion === 'SK-02' && file.validation?.status === 'PASS' ? 'CD-skill' : null;
}

if (import.meta.main) cli(() => {
  const { positionals } = parseArgs({ allowPositionals: true });
  need(positionals.length === 1, 'Usage: node score.mjs assessment.json');
  console.log(json(score(load(positionals[0]))).trimEnd());
});
