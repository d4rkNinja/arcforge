import { digest, redact } from './common.mjs';
import { atomsFor, evaluate } from './assessment-v4.mjs';
import { measurementSummary, metric } from './metrics.mjs';

export const capabilities = ['activeHarness', 'rootInstructions', 'nestedInstructions', 'skills', 'customRules', 'persistentMemory',
  'mcp', 'hooks', 'permissions', 'customAgents', 'behavioralEvaluations', 'git', 'effectiveRuntimePolicy', 'workflows', 'references'];
const configurationFeatures = ['mcp', 'hooks', 'permissions'];
export const unknownReasons = ['RUNTIME_UNAVAILABLE', 'TOOL_UNAVAILABLE', 'ACCESS_RESTRICTED', 'OUTSIDE_AUTHORIZED_SCOPE',
  'BUDGET_UNAVAILABLE', 'INSUFFICIENT_EVIDENCE', 'USER_CLARIFICATION_REQUIRED', 'BEHAVIORAL_TRIAL_REQUIRED',
  'VERIFICATION_FAILED_TO_EXECUTE', 'CHECK_NOT_EXECUTED'];
const unavailable = new Set(['ABSENT', 'UNSUPPORTED', 'OUT_OF_SCOPE']);
const phaseName = phase => phase === 'before' ? 'baseline' : 'after';

export function collect(inventory, rubric, phase = 'before') {
  const { files, diagnostics, capturedAt } = inventory;
  const complete = !Object.values(inventory.skipped).some(Boolean) && inventory.scope === 'Project candidates';
  const featureChecks = diagnostics?.configurationChecks ?? [];
  const markers = diagnostics?.markers ?? [];
  const text = files.filter(file => ['Instruction', 'Rule', 'Agent', 'Skill', 'Reference'].includes(file.type));
  const relevantLinks = file => (file.references ?? []).filter(ref => ref.status !== 'External unverified');
  const uncertainLinks = file => !file.sha256 || file.referencesTruncated || relevantLinks(file).some(ref => !['Present', 'Missing target'].includes(ref.status));
  const profile = {};
  const registry = [];
  const add = (id, criterionIds, result, check, observations, { reason, artifact = '.', limitations = [] } = {}) => {
    const v4 = rubric.version === 4;
    const binding = v4 && ({
      'CD-footprint': ['CE-02', 'footprint', 'STATIC_MEASUREMENT'],
      'CD-skill': ['SK-02', 'metadata', 'DETERMINISTIC_VALIDATION'],
      'CD-links': ['KI-01', 'links', 'DETERMINISTIC_VALIDATION'],
      'CD-reference-paths': ['PD-02', 'references', 'DETERMINISTIC_VALIDATION'],
      'CD-config': ['RT-03', 'configuration', 'DETERMINISTIC_VALIDATION'],
      'CD-git': ['MA-02', 'trace', 'DETERMINISTIC_VALIDATION'],
      'CD-skill-resources': ['SK-02', 'resources', 'DETERMINISTIC_VALIDATION'],
    })[id];
    if (binding) criterionIds = [binding[0]];
    registry.push({ id, criterionIds, phase: phaseName(phase), method: 'static', artifact, check, result,
      observations, limitations, verifiedAt: capturedAt, ...(reason ? { reason } : {}),
      ...(binding ? { checkId: binding[1], evidenceType: binding[2], basis: id, sampleSize: observations.checked ?? 1,
        evidenceReferences: ['CD-scan'] } : {}) });
  };
  const discover = (name, present, uncertain = false, evidence = 'Project inventory') => {
    profile[name] = { state: present ? 'PRESENT' : uncertain || !diagnostics || !complete ? 'UNKNOWN' : 'ABSENT', evidence };
  };
  discover('rootInstructions', files.some(f => f.type === 'Instruction' && f.inferredActivation === 'Root instruction candidate'));
  discover('nestedInstructions', files.some(f => f.type === 'Instruction' && f.inferredActivation === 'Scoped instruction candidate'));
  for (const [name, type] of Object.entries({ skills: 'Skill', customRules: 'Rule', persistentMemory: 'Memory', customAgents: 'Agent' }))
    discover(name, files.some(f => f.type === type));
  for (const name of configurationFeatures) {
    discover(name, featureChecks.some(f => f.features.includes(name))
      || files.some(f => name === 'hooks' && (f.type === 'Hook' || /(?:^|\/)hooks\.json$/.test(f.path))
        || name === 'mcp' && /(?:^|\/)(?:\.mcp|mcp|mcp_settings|\.roo\.mcp)\.json$/.test(f.path)
        || name === 'permissions' && /(?:^|\/)permissions\.json$/.test(f.path)),
    files.filter(f => f.type === 'Configuration').length !== featureChecks.length || featureChecks.some(f => f.status !== 'PASS'),
    'Recognized project paths and top-level configuration keys; effective runtime policy not inferred.');
  }
  for (const name of ['behavioralEvaluations', 'workflows', 'git']) discover(name, markers.includes(name) || (name === 'git' && inventory.git));
  discover('references', text.some(f => f.type === 'Reference' || relevantLinks(f).length), text.some(uncertainLinks));
  for (const name of ['activeHarness', 'effectiveRuntimePolicy']) profile[name] = {
    state: 'UNKNOWN', evidence: 'Project files do not establish active runtime state.',
  };

  add('CD-scan', [], complete ? 'PASS' : 'UNKNOWN', 'Inventory, bounded file inspection and exact duplicate candidates',
    { artifacts: files.length, inspected: files.filter(f => f.sha256).length, duplicateGroups: inventory.duplicates?.length ?? 0,
      rootInstructions: files.filter(f => f.inferredActivation === 'Root instruction candidate').length,
      nestedInstructions: files.filter(f => f.inferredActivation === 'Scoped instruction candidate').length },
    { reason: complete ? undefined : inventory.scope === 'Selected project files' ? 'OUTSIDE_AUTHORIZED_SCOPE' : 'ACCESS_RESTRICTED',
      limitations: ['Candidate paths, not actual activation. Exact duplicates do not prove redundancy.'] });
  if (profile.git.state !== 'ABSENT') add('CD-git', [], inventory.git ? 'PASS' : 'UNKNOWN', 'Git metadata and dirty state',
    { tracked: files.filter(f => f.tracking === 'Tracked').length, dirty: files.filter(f => f.tracking === 'Tracked' && f.localStatus !== 'Clean').length },
    { reason: inventory.git ? undefined : diagnostics?.gitRequested ? 'VERIFICATION_FAILED_TO_EXECUTE' : 'TOOL_UNAVAILABLE',
      limitations: ['Git execution requires trusted local configuration. History is not proof of recoverability.'] });
  if (featureChecks.length) {
    const failed = featureChecks.filter(f => f.status === 'FAIL').length;
    const unread = featureChecks.filter(f => f.status === 'UNKNOWN').length;
    const status = failed ? 'FAIL' : unread || rubric.version === 4 ? 'UNKNOWN' : 'PASS';
    add('CD-config', [], status, 'Local configuration syntax and capability declarations',
      { inspected: featureChecks.length - unread, invalid: failed, unverified: unread },
      { reason: status === 'UNKNOWN' ? 'CHECK_NOT_EXECUTED' : undefined,
        limitations: ['Syntax probe only. Validate supported settings against the documented project runtime; no values or commands were emitted.'] });
  } else if (rubric.version === 4 && complete && !files.some(f => f.type === 'Configuration')) {
    add('CD-config', [], 'PASS', 'Check for recognized project configuration requiring validation',
      { inspected: 0, invalid: 0 }, { limitations: ['No recognized project configuration. Runtime compatibility and effective policy are assessed separately.'] });
  }
  add('CD-footprint', ['context-measurement'], 'PASS', 'Calculate and label static context footprint',
    { estimatedTokens: inventory.context.discovered, rootCandidateTokens: inventory.context.rootCandidates,
      scopedCandidateTokens: inventory.context.scopedCandidates, skillMetadataTokens: inventory.context.skillMetadata,
      referenceTokens: inventory.context.byType.Reference ?? 0, duplicateTokens: inventory.context.duplicates,
      memoryBytes: files.filter(f => f.type === 'Memory').reduce((sum,f) => sum + (f.bytes ?? 0), 0) },
    { limitations: ['Not actual activation, model input or billed tokens. Memory content not read.'] });

  const skills = files.filter(f => f.type === 'Skill');
  const failedSkills = skills.filter(f => f.validation?.status === 'FAIL');
  const skillStatus = failedSkills.length ? 'FAIL'
    : !complete || skills.some(f => f.validation?.status !== 'PASS') ? 'UNKNOWN' : 'PASS';
  if (skills.length) add('CD-skill', ['skill-metadata'], skillStatus, 'Validate portable skill discovery candidates',
    { checked: skills.length, invalid: failedSkills.length }, { reason: skillStatus === 'UNKNOWN' ? 'INSUFFICIENT_EVIDENCE' : undefined,
      limitations: ['The bundled parser only validates the simple portable subset; use trusted full validation for complex YAML.'] });
  const links = text.flatMap(relevantLinks);
  const broken = links.filter(ref => ref.status === 'Missing target').length;
  const linkStatus = broken ? 'FAIL' : !complete || text.some(uncertainLinks) ? 'UNKNOWN' : 'PASS';
  const checked = links.filter(ref => ['Present', 'Missing target'].includes(ref.status)).length;
  if (profile.references.state !== 'ABSENT' || rubric.version === 4) add('CD-links', ['knowledge-links'], linkStatus, 'Validate supported local reference targets',
    { checked, valid: checked - broken, broken, unresolved: links.length - checked,
      externalUnverified: text.flatMap(f => f.references ?? []).filter(ref => ref.status === 'External unverified').length,
      noApplicableItems: profile.references.state === 'ABSENT' },
    { reason: linkStatus === 'UNKNOWN' ? rubric.version === 4 && complete ? 'CHECK_NOT_EXECUTED' : 'INSUFFICIENT_EVIDENCE' : undefined,
      limitations: ['Anchors, unsupported syntax and runtime includes require independent inspection. External URLs are not fetched.'] });
  if (rubric.version === 4 && linkStatus !== 'UNKNOWN') add('CD-reference-paths', [], linkStatus,
    'Verify declared local paths for progressive disclosure', { checked, valid: checked - broken, broken },
    { limitations: ['Declared paths only. Judge required knowledge coverage and runtime retrieval separately.'] });
  if (rubric.version === 4 && skills.length) {
    const broken = skills.flatMap(relevantLinks).filter(r => r.status === 'Missing target').length;
    const status = broken ? 'FAIL' : !complete || skills.some(uncertainLinks) ? 'UNKNOWN' : 'PASS';
    add('CD-skill-resources', [], status, 'Probe portable skill resource links', { checked: skills.flatMap(relevantLinks).length, broken },
      { reason: status === 'UNKNOWN' ? complete ? 'CHECK_NOT_EXECUTED' : 'INSUFFICIENT_EVIDENCE' : undefined, limitations: ['Local paths only; no installed runtime probe.'] });
  }
  return { profile, registry, stack: markers.filter(m => m.includes('/') || ['Python', 'Go', 'Rust', 'JVM', 'Ruby', 'PHP'].includes(m)) };
}

const questions = {
  'RT-03.configuration': 'Validate declared settings and conventions with a trusted local validator or the documented schema. Was anything rejected or unsupported?',
  'RT-03.compatibility': 'Do the discovered project conventions apply to the installed or documented harness and version?',
  'SK-01.strategy': 'Are the project’s task-specific workflows discoverable without loading them for unrelated work?',
  'SK-02.compatibility': 'Do the reviewed skills use portable conventions and references the intended harness can resolve?',
  'SK-04.ownership': 'Which skill owns each overlapping task? Is any overlap harmful?',
  'IN-01.scope': 'Which root and nested rules should apply to representative paths? Trace the documented precedence.',
  'IN-01.conflicts': 'Do obligations that apply together disagree after precedence and exceptions are considered?',
  'IN-02.clarity': 'Can a reader distinguish requirements, exceptions and preferences, and act on them?',
  'IN-03.invariants': 'Which project obligations must always hold? Are they available at the point they apply?',
  'CE-01.relevance': 'Classify sampled always-on tokens by usefulness to ordinary project work.',
  'CE-02.budget': 'Does the measured footprint fit this project’s needs? Identify concrete avoidable loading, not a universal cap.',
  'PD-01.placement': 'For each inspected knowledge unit, is it correctly placed in discovery metadata, activated instructions or an on-demand resource?',
  'PD-02.references': 'Resolve remaining in-scope paths, anchors and includes. Which declared paths are broken or unverifiable?',
  'PD-02.reachability': 'Trace the required knowledge units from their normal entry points. Which are reachable without relying on optional activation?',
  'KI-01.links': 'Complete local reference and anchor validation; report valid and checked targets.',
  'KI-01.sufficiency': 'Can a reader find the required procedure or source where the project promises it?',
  'KI-02.freshness': 'Check sampled version-dependent claims against installed or authoritative sources, not file age.',
  'KI-03.authority': 'Which source settles each important project fact? Identify competing or stale sources.',
  'SG-02.privacy': 'Inspect retention, exposure and redaction controls without copying sensitive values.',
  'SG-03.untrusted': 'Inspect how instructions and configuration treat untrusted content and execution. Do not execute discovered commands.',
  'MM-01.continuity': 'How does work resume from existing authoritative project state? Is stateless operation sufficient?',
  'MM-02.facts': 'Compare durable project facts with their authoritative sources; count identified, evaluated and correct facts.',
  'MM-03.updates': 'Can a reader identify which source or revision supersedes an old fact? Compare observed updates.',
  'MM-04.recovery': 'Trace where a maintainer would recover important project decisions and task state.',
  'MM-05.retention': 'Is retained material scoped, necessary and safe? Do not require dedicated memory.',
  'MA-01.maintenance': 'Can maintainers locate and update the authoritative instructions without editing competing copies?',
  'MA-02.trace': 'Use trusted local history or another actual trace to check that relevant changes can be inspected.',
  'MA-02.validation': 'Find the trusted checks that cover this environment and run relevant safe ones; record what they actually cover.',
  'MA-03.recovery': 'Independently verify recovery of affected bytes in an isolated authorized location.',
  'IN-04.ledger': 'Verify the frozen preservation ledger and mapped obligations independently; receipts cannot replace it.',
};

const evidenceTypes = { static: ['STATIC_MEASUREMENT', 'DETERMINISTIC_VALIDATION'],
  semantic: ['SEMANTIC_INSPECTION'], runtime: ['RUNTIME_OBSERVATION'], behavioral: ['BEHAVIORAL_TRIAL'],
  'trusted-test': ['DETERMINISTIC_VALIDATION'], 'independent-review': ['INDEPENDENT_REVIEW'] };

export function inspectionQueue(snapshot, rubric, mode, focusedScope) {
  const { atomic } = evaluate(snapshot.diagnostics, rubric, mode, undefined, false, focusedScope);
  return atomsFor(rubric.criteria).filter(a => atomic[a.id].status === 'UNKNOWN').map(a => ({
    check: a.id, method: a.method, evidence: a.types, ...(a.metric ? { metric: a.metric } : {}),
    reason: atomic[a.id].reason, question: questions[a.id] ?? rubric.criteria.find(c => c.id === a.criterion).expected,
    ...(atomic[a.id].evidence.length ? { registered: atomic[a.id].evidence } : {}),
  }));
}

export function registerObservation(snapshot, rubric, phase, receipt) {
  const { check, artifact, method, result, observation, scope, limitation, reason,
    measurements = {}, sources = [], sampleSize = 1, finding, problem, basis = scope } = receipt;
  const atom = atomsFor(rubric.criteria).find(a => a.id === check);
  const type = evidenceTypes[method]?.find(t => atom?.types.includes(t)
    || (t === 'SEMANTIC_INSPECTION' && check === 'SG-01.authority' && result !== 'PASS'));
  if (!atom || check === 'IN-04.ledger' || !type || !['PASS', 'FAIL', 'UNKNOWN'].includes(result)
    || [artifact, observation, scope, limitation, basis].some(value => typeof value !== 'string' || !value.trim())
    || (result === 'UNKNOWN') !== Boolean(reason)) throw new Error('Observation must specify a check, permitted method, artifact, result, scope, evidence and limitation.');
  const file = snapshot.files.find(file => file.path === artifact);
  const references = [...new Set([...sources, ...(file ? [file.path] : []), 'CD-scan'])];
  const clean = value => typeof value === 'string' ? redact(value) : value;
  const observations = Object.fromEntries(Object.entries(measurements).map(([key,value]) => [redact(key), clean(value)]));
  Object.assign(observations, { observation: redact(observation), scope: redact(scope), ...(finding ? { finding } : {}) });
  if (!finding && result === 'PASS' && atom.metric
    && metric(atom.metric, observations, measurementSummary(snapshot.diagnostics)).value == null) {
    throw new Error('A quantitative observation needs the counts and sample required by the rubric.');
  }
  if (result === 'FAIL' && finding !== undefined) throw new Error('Targeted closure is a passing recheck, not a replacement for a failed atom.');
  if (Object.hasOwn(observations, 'finding') && !finding) throw new Error('Supply the finding ID using the finding field.');
  const row = { id: `receipt-${digest(JSON.stringify([check, artifact, method, basis, finding])).slice(0, 24)}`,
    criterionIds: [atom.criterion], checkId: check.split('.')[1], evidenceType: type,
    phase: phaseName(phase), method, artifact, check: questions[check] ?? check, result, observations,
    basis: redact(basis), sampleSize, evidenceReferences: references, limitations: [redact(limitation)],
    verifiedAt: new Date().toISOString(), ...(reason ? { reason } : {}) };
  const registry = snapshot.diagnostics.registry;
  if (registry.some(old => old.id === row.id && old.result === 'FAIL' && row.result !== 'FAIL')) {
    throw new Error('A passing or unknown observation cannot replace a recorded failure in the same phase.');
  }
  if (registry.some(old => old.id === row.id && old.result === 'PASS' && row.result === 'UNKNOWN')) {
    throw new Error('A gap cannot replace an executed observation in the same phase.');
  }
  // A project-wide follow-up supersedes a preliminary gap from the bundled probe,
  // not a recorded failure or an independent sample.
  snapshot.diagnostics.registry = registry.filter(old => old.id !== row.id
    && !(artifact === '.' && ['static', 'trusted-test'].includes(method) && old.id.startsWith('CD-')
      && old.result === 'UNKNOWN' && old.checkId === row.checkId && old.criterionIds[0] === atom.criterion)).concat(row);
  if (problem) {
    const { title, location, impact, recommendation, retain, recheck, kind, severity } = problem;
    if (result !== 'FAIL' || ![title, location, impact, recommendation, retain, recheck].every(s => typeof s === 'string' && s.trim()))
      throw new Error('A finding needs a failed observation and a location, impact, correction, preservation and recheck.');
    const id = `F-${digest(JSON.stringify([check, artifact, location, title])).slice(0, 20)}`;
    snapshot.findings = snapshot.findings.filter(f => f.id !== id).concat({
      id, path: artifact, criterion: atom.criterion, title: clean(title), location: clean(location), impact: clean(impact),
      scope: clean(scope), evidence: clean(observation), limitation: clean(limitation), recommendation: clean(recommendation),
      retain: clean(retain), recheck: clean(recheck), kind: kind ?? 'Semantic', severity: severity ?? 'Medium',
    });
  }
}

export function reconcile(diagnostics, rubric, mode) {
  const byCriterion = new Map();
  for (const row of diagnostics.registry) for (const id of row.criterionIds) {
    if (!byCriterion.has(id)) byCriterion.set(id, []);
    byCriterion.get(id).push(row);
  }
  return Object.fromEntries(rubric.criteria.filter(c => c.strategy !== 'preservation').map(c => {
    const rows = byCriterion.get(c.id) ?? [];
    const failed = rows.filter(row => row.result === 'FAIL');
    const requiredMissing = c.capabilities.filter(key => diagnostics.profile[key].state === 'REQUIRED_BUT_MISSING');
    const excluded = !c.mandatory && (c.id === 'maintenance-recovery' ? mode === 'Audit'
      : c.capabilities.every(key => unavailable.has(diagnostics.profile[key].state)));
    const passes = rows.filter(row => row.result === 'PASS');
    const gaps = rows.filter(row => row.result === 'UNKNOWN');
    const selected = failed.length ? failed : requiredMissing.length || excluded ? [] : passes.length ? passes : gaps;
    const status = failed.length || requiredMissing.length ? 'FAIL' : excluded ? 'NOT_APPLICABLE' : passes.length ? 'PASS' : 'UNKNOWN';
    const reason = status === 'UNKNOWN' ? gaps.at(-1)?.reason ?? ({ static: 'CHECK_NOT_EXECUTED', semantic: 'CHECK_NOT_EXECUTED',
      runtime: 'RUNTIME_UNAVAILABLE', behavioral: 'BEHAVIORAL_TRIAL_REQUIRED' }[c.strategy]) : undefined;
    const limitation = requiredMissing.length ? `Required capability missing: ${requiredMissing.join(', ')}.`
      : excluded ? (c.capabilities.length ? c.capabilities.map(key => `${key}: ${diagnostics.profile[key].state} (${diagnostics.profile[key].evidence})`).join('; ')
        : 'No applied change to recover in an audit.')
        : selected.length ? selected.flatMap(row => row.limitations).join(' ') || 'See registered observations.'
          : 'No sufficient registered observation.';
    return [c.id, { status, evidence: selected.map(row => row.id).slice(0, 40), limitation: limitation.slice(0, 500), ...(reason ? { reason } : {}) }];
  }));
}

export function verificationRows(registry) {
  return registry.map(row => ({ id: row.id, check: row.check, status: row.result,
    evidence: Object.entries(row.observations).map(([key, value]) => `${key}: ${value}`).concat(row.limitations).join('; ').slice(0, 20000) || 'No further detail.' }));
}
