import { measurementSummary, metric } from './metrics.mjs';

export const atomKey = (criterion, atom) => `${criterion.id}.${atom.id}`;
export const atomsFor = criteria => criteria.flatMap(c => c.atoms.map(a => ({ ...a, id: atomKey(c, a),
  criterion: c.id, critical: c.critical, category: c.category })));

export function summarizeExecution(outcomes) {
  const entries = Object.entries(outcomes);
  const pending = entries.filter(([, check]) => check.execution === 'NOT_EXECUTED' || check.reason === 'CHECK_NOT_EXECUTED');
  const errors = entries.filter(([, check]) => check.execution === 'EXECUTION_FAILED');
  const completed = entries.filter(([, check]) => check.execution === 'COMPLETED' && check.reason !== 'CHECK_NOT_EXECUTED').length;
  return { pending: pending.map(([id]) => id), failed: errors.map(([id]) => id),
    completed, attempted: completed + errors.length, runnable: completed + errors.length + pending.length };
}

function applicability(c, diagnostics, mode) {
  if (c.conditional === 'repair') return mode === 'Audit'
    ? ['CONDITIONAL_NOT_APPLICABLE', 'No repair in read-only audit.']
    : ['CONDITIONAL_APPLICABLE', 'Repair or restructuring assessment.'];
  if (c.conditional === 'skills') {
    const { state, evidence } = diagnostics.profile.skills;
    return [state === 'ABSENT' || state === 'UNSUPPORTED' ? 'CONDITIONAL_NOT_APPLICABLE'
      : state === 'UNKNOWN' ? 'APPLICABILITY_UNKNOWN' : state === 'OUT_OF_SCOPE' ? 'OUT_OF_SCOPE' : 'CONDITIONAL_APPLICABLE', evidence];
  }
  return ['REQUIRED', 'Mandatory principle; no custom implementation mechanism is required.'];
}

export function evaluate(diagnostics, rubric, mode, derived, after = false, focusedScope) {
  const measurements = measurementSummary(diagnostics);
  const buckets = new Map();
  for (const record of diagnostics.registry) if (record.checkId && record.criterionIds.length === 1) {
    const id = `${record.criterionIds[0]}.${record.checkId}`;
    if (!buckets.has(id)) buckets.set(id, []);
    buckets.get(id).push(record);
  }
  const atomic = {}, checks = {};
  for (const c of rubric.criteria) {
    for (const a of c.atoms) {
      const id = atomKey(c, a);
      const [state, rationale] = Object.hasOwn(focusedScope?.excluded ?? {}, id)
        ? ['OUT_OF_SCOPE', focusedScope.excluded[id]] : applicability(c, diagnostics, mode);
      const rows = buckets.get(id) ?? [];
      const isExcluded = ['CONDITIONAL_NOT_APPLICABLE', 'OUT_OF_SCOPE'].includes(state);
      const missing = c.conditional === 'skills' && diagnostics.profile.skills.state === 'REQUIRED_BUT_MISSING';
      const negative = rows.filter(r => r.result === 'FAIL');
      const positive = rows.filter(r => r.result === 'PASS' && !r.observations.finding);
      // Multiple positive samples must be combined once at source; never select the best sample.
      const r = positive.length === 1 ? positive[0] : null;
      // Contradictory records cannot override a demonstrated failure. A single
      // measured failure can retain partial credit only on a non-critical atom.
      const measured = a.metric && (negative.length
        ? negative.length === 1 ? negative[0] : null : r);
      const measurement = measured ? metric(a.metric, measured.observations, measurements) : null;
      const value = measurement?.value;
      const quantitative = typeof value === 'number';
      const gap = rows.filter(r => r.result === 'UNKNOWN').at(-1);
      const critical = rows.some(r => r.observations.criticalViolation === true);
      const noReferences = id === 'KI-01.links' && diagnostics.profile.references.state === 'ABSENT'
        && r?.observations.checked === 0 && r.observations.unresolved === 0 && r.observations.externalUnverified === 0;
      const runtimeBacked = c.id !== 'CE-03' || (measurements.performance?.attempts === r?.sampleSize
        && measurements.performance?.input !== null && measurements.performance?.output !== null
        && measurements.performance?.medianLatencyMs !== null && measurements.performance?.successes > 0);
      let status = missing || critical || negative.length && (!quantitative || value === 1) ? 'FAIL'
        : isExcluded && !positive.length && !negative.length ? 'NOT_APPLICABLE'
          : gap && !negative.length ? 'UNKNOWN'
            : quantitative ? value === 1 ? 'PASS' : 'FAIL'
              : r && (!a.metric || noReferences) && runtimeBacked ? 'PASS' : 'UNKNOWN';
      let evidence = rows.map(r => r.id).slice(0, 40);
      if (c.id === 'IN-04' && after && !isExcluded && derived) {
        status = derived.status;
        evidence = derived.evidence;
      }
      const reason = status === 'UNKNOWN' ? gap?.reason ?? (rows.length || a.method === 'preservation' ? 'INSUFFICIENT_EVIDENCE'
        : a.method === 'runtime' ? 'RUNTIME_UNAVAILABLE' : a.method === 'behavioral' ? 'BEHAVIORAL_TRIAL_REQUIRED' : 'CHECK_NOT_EXECUTED') : undefined;
      const source = measured || (negative.length ? negative.length === 1 && negative[0] : r);
      atomic[id] = { status, evidence, applicability: status !== 'NOT_APPLICABLE' && isExcluded
        ? c.conditional ? 'CONDITIONAL_APPLICABLE' : 'REQUIRED' : state,
        rationale: status !== 'NOT_APPLICABLE' && isExcluded ? 'Observed evidence overrides the proposed exclusion.' : rationale,
        execution: status === 'NOT_APPLICABLE' ? 'EXCLUDED'
          : reason === 'VERIFICATION_FAILED_TO_EXECUTE' ? 'EXECUTION_FAILED'
            : status !== 'UNKNOWN' || positive.length || negative.length ? 'COMPLETED'
              : reason === 'CHECK_NOT_EXECUTED' ? 'NOT_EXECUTED' : 'BLOCKED',
        limitation: missing ? `A required capability is missing. ${rationale}` : rows.flatMap(r => r.limitations).join(' ').slice(0, 500)
          || (reason ? 'No sufficient registered observation.' : rationale),
        ...(reason ? { reason } : {}), ...(measurement ? { measurement } : {}),
        ...(quantitative && !c.critical && !missing && !critical && (!negative.length || value < 1) ? { value } : {}),
        ...(source ? { basis: source.basis ?? null, provenance: source.evidenceType, observedMethod: source.method } : {}),
        ...(critical || negative.length && c.critical ? { criticalFailure: true } : {}) };
    }
    const results = c.atoms.map(a => atomic[atomKey(c, a)]);
    const status = results.some(r => r.status === 'FAIL') ? 'FAIL' : results.some(r => r.status === 'UNKNOWN') ? 'UNKNOWN'
      : results.some(r => r.status === 'PASS') ? 'PASS' : 'NOT_APPLICABLE';
    if (c.id !== 'IN-04') checks[c.id] = { status, evidence: [...new Set(results.flatMap(r => r.evidence))].slice(0, 40),
      limitation: results.map(r => r.limitation).join(' ').slice(0, 500),
      ...(status === 'UNKNOWN' ? { reason: results.find(r => r.reason === 'CHECK_NOT_EXECUTED')?.reason ?? results.find(r => r.reason)?.reason } : {}) };
  }
  return { atomic, checks, measurements };
}
