import { relativePath } from './common.mjs';
import { isArcForgePath } from './scan.mjs';

export const criterion = 'instruction-preservation';
const protectedCategories = new Set(['Critical security requirements', 'Business requirements', 'Architectural invariants',
  'Historical failure prevention', 'Testing and verification requirements']);
const dimensions = ['semantic', 'protectedRetention', 'scope', 'strength', 'discoverability', 'regression'];
const retained = new Set(['PRESERVE', 'RECOMMEND_ENFORCEMENT', 'DEFER_FOR_CLARIFICATION']);
const moved = new Set(['RELOCATE', 'CONSOLIDATE', 'SCOPE']);
const strengthClass = value => ['MUST NOT', 'NEVER'].includes(value) ? 'prohibition' : value;
export const hostPath = path => relativePath(path) && !isArcForgePath(path);
const evidenceMap = phase => new Map(phase?.verification.map(v => [v.id, v]) ?? []);
const isProtected = req => req.protected || protectedCategories.has(req.category);

export function validatePreservation(data, need) {
  const baseline = data.before.instructionBaseline;
  const results = data.after?.instructionResults;
  need(!data.before.instructionResults && !data.after?.instructionBaseline,
    'Instruction baseline belongs before repair; results belong after.');
  const files = new Set(data.before.files.map(file => file.path));
  const paths = new Set(baseline?.affectedPaths);
  need(paths.size === (baseline?.affectedPaths.length ?? 0) && [...paths].every(hostPath),
    'Invalid or duplicate affected instruction path.');
  const requirements = new Set();
  const beforeEvidence = evidenceMap(data.before);
  const afterEvidence = evidenceMap(data.after);
  if (baseline) need(beforeEvidence.has(baseline.coverage), 'Missing baseline requirement coverage evidence.');
  if (results) need(afterEvidence.has(results.coverage), 'Missing after requirement coverage evidence.');
  for (const req of baseline?.requirements ?? []) {
    need(!requirements.has(req.id) && paths.has(req.path) && files.has(req.path)
      && (!req.proposedDestination || paths.has(req.proposedDestination)),
    'Requirement must have a unique ID and origin/destination in the affected scope.');
    requirements.add(req.id);
  }
  const decisions = new Set();
  for (const d of data.decisions ?? []) {
    need(!decisions.has(d.id) && d.requirements.length && new Set(d.requirements).size === d.requirements.length
      && d.requirements.every(id => requirements.has(id))
      && (!d.approvedDestination || hostPath(d.approvedDestination))
      && (['UNRESOLVED', 'DEFERRED'].includes(d.status) || d.summary),
    'User decision must be unique and reference known requirements with a safe outcome summary when decided.');
    decisions.add(d.id);
  }
  const ids = new Set();
  for (const row of results?.rows ?? []) {
    need(requirements.has(row.id) && !ids.has(row.id) && (!row.destination || hostPath(row.destination))
      && (!row.decision || decisions.has(row.decision))
      && Object.values(row.checks).every(id => afterEvidence.has(id)),
    'Preservation result must uniquely reference a baseline requirement and phase-local evidence.');
    ids.add(row.id);
  }
}

export function preservation(data) {
  const { before, after } = data;
  const baseline = before.instructionBaseline;
  const results = after?.instructionResults;
  const beforeEvidence = evidenceMap(before), afterEvidence = evidenceMap(after);
  const afterFiles = new Map(after?.files.map(file => [file.path, file]));
  const beforeFiles = new Map(before.files.map(file => [file.path, file]));
  const rows = new Map(results?.rows.map(row => [row.id, row]));
  const decisions = new Map((data.decisions ?? []).map(d => [d.id, d]));
  const byRequirement = new Map();
  for (const d of decisions.values()) for (const id of d.requirements) {
    if (!byRequirement.has(id)) byRequirement.set(id, []);
    byRequirement.get(id).push(d);
  }
  const trackedPaths = new Set(baseline?.affectedPaths);
  const paths = new Set((data.changes ?? []).map(change => change.path));
  if (after) for (const path of new Set([...beforeFiles.keys(), ...afterFiles.keys()])) {
    const a = beforeFiles.get(path), b = afterFiles.get(path);
    if (!a || !b || a.sha256 !== b.sha256) paths.add(path);
  }
  const missingPaths = [...paths].filter(path => !trackedPaths.has(path));
  const coverageStates = [beforeEvidence.get(baseline?.coverage)?.status, afterEvidence.get(results?.coverage)?.status];
  const entries = (baseline?.requirements ?? []).map(req => {
    const row = rows.get(req.id);
    const related = byRequirement.get(req.id) ?? [];
    const selected = decisions.get(row?.decision);
    const timely = d => Date.parse(d.recordedAt) >= Date.parse(before.capturedAt)
      && Date.parse(d.recordedAt) < Date.parse(after?.capturedAt);
    const approved = selected?.status === 'APPROVED' && selected.requirements.includes(req.id) && timely(selected)
      && selected.approvedAction === row.action && selected.approvedDestination === row.destination;
    const pendingDecision = related.some(d => ['UNRESOLVED', 'DEFERRED'].includes(d.status));
    const awaiting = row?.action === 'DEFER_FOR_CLARIFICATION' || (!row && req.proposedAction === 'DEFER_FOR_CLARIFICATION')
      || pendingDecision;
    const changed = row && !retained.has(row.action);
    const removed = row?.action === 'REMOVE_WITH_APPROVAL';
    const medium = req.risk === 'Medium' || moved.has(row?.action);
    const high = req.risk === 'High' || removed;
    const unauthorized = !!changed && (
      pendingDecision || row.action !== req.proposedAction || row.destination !== req.proposedDestination
      || related.some(d => d.status === 'REJECTED' && (!approved || d.recordedAt >= selected.recordedAt))
      || (high ? row.approval !== 'EXPLICIT' || !approved
        : row.approval !== 'AUTHORIZED_SCOPE' && (row.approval !== 'EXPLICIT' || !approved)));
    const issues = [];
    const unknown = [];
    if (unauthorized) issues.push('Applied change lacks matching authorization.');
    if (removed && isProtected(req)) issues.push('Protected requirement removed.');
    if (removed && !['Confirmed redundant instructions', 'Confirmed obsolete instructions'].includes(req.category))
      issues.push('Removal lacks confirmed redundancy or obsolescence.');
    if (row && !removed && ['ALWAYS_ON', 'SCOPED_REQUIRED'].includes(req.activationKind) && row.activationKind === 'OPTIONAL')
      issues.push('Mandatory activation replaced by an optional path.');
    if (row && !removed && req.strength !== 'UNKNOWN' && row.strength && row.strength !== 'UNKNOWN'
        && strengthClass(req.strength) !== strengthClass(row.strength)) issues.push('Normative strength changed.');
    if (row && !removed && (row.destination ? !afterFiles.has(row.destination) : !afterFiles.has(req.path))) {
      if (!afterFiles.has(req.path) && row.action === 'PRESERVE') issues.push('Preserved requirement has no observed origin.');
      else unknown.push('No observed destination.');
    }
    if (row && removed && (row.destination || row.activationKind)) issues.push('Removal claims a retained destination or activation.');
    if (row && !removed && (!row.destination || !row.activation || !row.activationKind || row.activationKind === 'UNKNOWN'))
      unknown.push('Destination or effective activation unverified.');
    if (row && !removed && (!row.strength || row.strength === 'UNKNOWN')) unknown.push('Resulting normative strength unverified.');
    if (row && retained.has(row.action) && row.destination && row.destination !== req.path)
      issues.push('Retained requirement reported at a different location.');
    if (awaiting) unknown.push('Clarification is pending.');
    if (req.strength === 'UNKNOWN' || req.activationKind === 'UNKNOWN'
        || (req.category === 'Instructions requiring user clarification'
          && !related.some(d => ['APPROVED', 'CLARIFIED'].includes(d.status) && timely(d))))
      unknown.push('Baseline intent, strength or activation unresolved.');
    if (!row) unknown.push('No observed preservation result.');
    if (row && medium && changed && !req.proposedDestination && !removed) unknown.push('No reviewable destination in the baseline proposal.');
    for (const dimension of dimensions) {
      const status = afterEvidence.get(row?.checks[dimension])?.status;
      if (status === 'FAIL') issues.push(`${dimension}: failed verification.`);
      else if (status !== 'PASS') unknown.push(`${dimension}: unverified.`);
    }
    return { req, row, awaiting, unauthorized, issues, unknown, status: issues.length ? 'FAIL' : unknown.length ? 'UNKNOWN' : 'PASS' };
  });
  const failed = entries.filter(entry => entry.status === 'FAIL');
  const coverageFailed = coverageStates.includes('FAIL');
  const complete = after && baseline && results && coverageStates.every(status => status === 'PASS')
    && !missingPaths.length && (paths.size > 0 || entries.length > 0);
  const status = failed.length || coverageFailed ? 'FAIL'
    : complete && entries.every(entry => entry.status === 'PASS') ? 'PASS' : 'UNKNOWN';
  const approvedRemovals = entries.filter(e => e.status === 'PASS' && e.row?.action === 'REMOVE_WITH_APPROVAL');
  const required = entries.filter(e => !approvedRemovals.includes(e));
  const preserved = required.filter(e => e.status === 'PASS').length;
  const mapped = required.filter(e => e.row?.destination && e.row?.activation && e.row?.activationKind !== 'UNKNOWN'
    && afterFiles.has(e.row.destination)).length;
  return { status, entries, missingPaths, coverageFailed, complete: !!complete,
    counts: { required: required.length, preserved, mapped, approvedRemovals: approvedRemovals.length,
      preservationCoverage: required.length ? preserved / required.length : null,
      mappingCompleteness: required.length ? mapped / required.length : null },
    evidence: [...new Set([results?.coverage, ...entries.flatMap(e => Object.values(e.row?.checks ?? {}))].filter(Boolean))].slice(0, 40),
    blockers: failed.length + Number(coverageFailed) };
}
