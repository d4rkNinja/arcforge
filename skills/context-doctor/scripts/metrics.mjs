const divide = (n, d) => d > 0 ? n / d : null;
const counts = (...xs) => xs.every(x => Number.isSafeInteger(x) && x >= 0);
const fraction = (n, d) => counts(n, d) && n <= d ? divide(n, d) : null;

export function classification(tp, fp, fn) {
  if (!counts(tp, fp, fn)) return { precision: null, recall: null, f1: null };
  const precision = divide(tp, tp + fp), recall = divide(tp, tp + fn);
  return { precision, recall, f1: precision === null || recall === null ? null : divide(2 * tp, 2 * tp + fp + fn) };
}

export function reliability(tasks) {
  const k = tasks[0]?.length ?? 0;
  if (!k || !tasks.every(task => task.length === k && task.every(x => typeof x === 'boolean'))) return null;
  return { k, tasks: tasks.length, trials: k * tasks.length,
    perTrial: tasks.flat().filter(Boolean).length / (k * tasks.length),
    passAtK: tasks.filter(task => task.some(Boolean)).length / tasks.length,
    allPassAtK: tasks.filter(task => task.every(Boolean)).length / tasks.length };
}

export function performance(attempts) {
  const fields = ['input', 'cached', 'cacheWrite', 'output', 'durationMs', 'toolCalls', 'repeatedCalls', 'costMicrounits', 'firstTokenMs'];
  const total = key => attempts.length && attempts.every(a => counts(a[key])) ? attempts.reduce((sum, a) => sum + a[key], 0) : null;
  const sums = Object.fromEntries(fields.map(key => [key, total(key)]));
  const validCache = attempts.every(a => counts(a.cached, a.input) && a.cached <= a.input);
  const successes = attempts.filter(a => a.success).length;
  const latency = sums.durationMs === null ? [] : attempts.map(a => a.durationMs).sort((a,b) => a-b);
  const n = latency.length;
  const tokens = sums.input === null || sums.output === null ? null : sums.input + sums.output;
  return { attempts: attempts.length, successes, ...sums, totalTokens: tokens,
    uncached: validCache && sums.input !== null ? sums.input - sums.cached : null,
    cacheHitRate: validCache ? divide(sums.cached, sums.input) : null,
    meanFirstTokenMs: sums.firstTokenMs === null ? null : divide(sums.firstTokenMs, attempts.length),
    meanLatencyMs: sums.durationMs === null ? null : divide(sums.durationMs, n),
    medianLatencyMs: n ? (latency[Math.floor((n - 1) / 2)] + latency[Math.floor(n / 2)]) / 2 : null,
    p95LatencyMs: n >= 20 ? latency[Math.ceil(.95 * n) - 1] : null, latencySamples: n, percentileMethod: 'Nearest rank (p95, at least 20 samples); midpoint median',
    costPerSuccessMicrounits: sums.costMicrounits === null ? null : divide(sums.costMicrounits, successes),
    tokensPerSuccess: tokens === null ? null : divide(tokens, successes),
    toolCallsPerSuccess: sums.toolCalls === null ? null : divide(sums.toolCalls, successes),
    failedCostMicrounits: attempts.filter(a => !a.success).every(a => counts(a.costMicrounits))
      ? attempts.filter(a => !a.success).reduce((sum, a) => sum + a.costMicrounits, 0) : null };
}

const ratioFields = {
  relevance: ['relevantTokens', 'evaluatedTokens'], placement: ['correctUnits', 'evaluatedUnits'],
  reachability: ['reachableUnits', 'requiredUnits'], references: ['valid', 'checked'], freshness: ['validClaims', 'evaluatedClaims'],
  facts: ['correctFacts', 'evaluatedFacts'], updates: ['correctUpdates', 'evaluatedUpdates'], abstention: ['correctAbstentions', 'unanswerable'],
  success: ['successfulTrials', 'validTrials'], adherence: ['satisfiedChecks', 'evaluatedChecks'],
};
export function metric(key, o, measurements = {}) {
  if (key === 'activation' || key === 'retrieval') {
    const m = classification(o.tp, o.fp, o.fn);
    return { ...m, value: o.representative === true && (key !== 'activation' || (counts(o.negativeCases, o.positiveCases)
      && o.negativeCases > 0 && o.positiveCases > 0 && o.tp + o.fn === o.positiveCases && o.fp <= o.negativeCases))
      ? m.f1 : null, formula: '2 × TP / (2 × TP + FP + FN), with defined precision and recall' };
  }
  if (key === 'reliability') {
    const m = measurements.reliability;
    return { ...m, matureSample: m ? (m.k >= 5 ? 'Five or more trials per case; confirm fresh contexts' : 'Fewer than five trials per case') : null,
      value: m?.k >= 2 && o.freshContexts === true ? m.allPassAtK : null, formula: 'Tasks passing every attempt / tasks with equal repeated attempts' };
  }
  if (key === 'regression') {
    const regressionRate = fraction(o.regressions, o.previouslyPassing);
    return { regressionRate, newPasses: o.newPasses ?? null, value: regressionRate === null ? null : 1 - regressionRate,
      formula: '1 − regressions / previously passing paired cases' };
  }
  const [n, d] = ratioFields[key];
  return { value: fraction(o[n], o[d]), formula: `${n} / ${d}`,
    ...(key === 'relevance' ? { classificationCoverage: fraction(o.classifiedTokens, o.inspectedTokens), uncertainTokens: o.uncertainTokens ?? null }
      : key === 'facts' ? { verificationCoverage: fraction(o.evaluatedFacts, o.identifiedFacts) } : {}) };
}

export function measurementSummary(diagnostics) {
  return { performance: diagnostics.attempts?.length ? performance(diagnostics.attempts) : null,
    reliability: diagnostics.repeatedTrials?.length ? reliability(diagnostics.repeatedTrials) : null };
}
