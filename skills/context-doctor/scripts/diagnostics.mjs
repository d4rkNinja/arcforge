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
    registry.push({ id, criterionIds, phase: phaseName(phase), method: 'static', artifact, check, result,
      observations, limitations, verifiedAt: capturedAt, ...(reason ? { reason } : {}) });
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
    add('CD-config', [], failed ? 'FAIL' : unread ? 'UNKNOWN' : 'PASS', 'Local configuration syntax and capability declarations',
      { inspected: featureChecks.length - unread, invalid: failed, unverified: unread },
      { reason: !failed && unread ? 'TOOL_UNAVAILABLE' : undefined,
        limitations: ['Strict JSON only. No values, commands, policy verdicts or external connections.'] });
  }
  add('CD-footprint', ['context-measurement'], 'PASS', 'Calculate and label static context footprint',
    { estimatedTokens: inventory.context.discovered }, { limitations: ['Not actual activation, model input or billed tokens.'] });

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
  if (profile.references.state !== 'ABSENT') add('CD-links', ['knowledge-links'], linkStatus, 'Validate supported local reference targets',
    { checked: links.filter(ref => ['Present', 'Missing target'].includes(ref.status)).length, broken },
    { reason: linkStatus === 'UNKNOWN' ? 'INSUFFICIENT_EVIDENCE' : undefined,
      limitations: ['Anchors, unsupported syntax and runtime includes require independent inspection. External URLs are not fetched.'] });
  return { profile, registry, stack: markers.filter(m => m.includes('/') || ['Python', 'Go', 'Rust', 'JVM', 'Ruby', 'PHP'].includes(m)) };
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
