import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';
import { cli, load, redact } from './common.mjs';
import { rubricFor, score } from './score.mjs';
import { atomsFor } from './assessment-v4.mjs';

const escape = value => redact(String(value ?? 'Unavailable')).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const label = n => Number.isFinite(n) ? new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(n) : 'Unavailable';
const percentage = n => Number.isFinite(n) ? `${n.toFixed(1)}%` : 'Unavailable';
const deltaLabel = n => Number.isFinite(n) ? `${n > 0 ? '+' : ''}${n.toFixed(1)} pp` : 'Unavailable';
const plain = text => `<p class="muted">${escape(text)}</p>`;
const field = (name, value) => `<p><strong>${escape(name)}:</strong> ${escape(value)}</p>`;
const definitionHtml = (name, html) => `<div><dt>${escape(name)}</dt><dd>${html}</dd></div>`;
const definition = (name, value) => definitionHtml(name, escape(value));
const artifactFacts = (title, facts) => `<div><h4>${title}</h4><dl>${facts}</dl></div>`;
const time = iso => iso
  ? `<time datetime="${escape(iso)}">${escape(iso.replace('T', ' ').replace(/Z$/, ' UTC (+00:00)'))}</time>`
  : 'Unavailable';
const tag = (text, tone = 'muted') => `<span class="status ${tone}">${escape(text)}</span>`;
const status = state => tag(state ?? 'UNKNOWN', state === 'PASS' ? 'pass' : state === 'FAIL' ? 'fail' : 'muted');
const anchor = (phase, id) => `${phase}-${id}`;
const headings = ['overview', 'dimensions', 'footprint', 'freshness', 'inventory', 'findings', 'conflicts', 'preservation', 'decisions', 'repairs', 'verification', 'diagnostics', 'methodology', 'recommendations'];
const section = (id, heading, body, intro = '') =>
  `<section id="${id}"><div class="section-heading"><div class="eyebrow">${String(headings.indexOf(id) + 1).padStart(2, '0')} / Diagnostics</div><h2>${heading}</h2>${intro ? plain(intro) : ''}</div>${body}</section>`;
const panel = (body, variant = '') => `<div class="panel${variant ? ` ${variant}` : ''}">${body}</div>`;
const details = (title, body) => `<details><summary>${escape(title)}</summary><div class="detail-body">${body}</div></details>`;
const table = (headers, body, cards = false) => body ? `<div class="table-wrap${cards ? ' table-cards' : ''}" tabindex="0" role="region" aria-label="${escape(headers[0])} table"><table role="table"><thead role="rowgroup"><tr role="row">${headers.map(h => `<th scope="col" role="columnheader">${escape(h)}</th>`).join('')}</tr></thead><tbody role="rowgroup">${body}</tbody></table></div>` : plain('No entries recorded.');
const cells = (...items) => items.map(item => `<td>${item}</td>`).join('');
const filters = (group, all, options, body, count) => count ? `<div data-filter><div class="toolbar js-only">
  <label class="search-control"><span class="control-label">Search</span><span class="search-shell"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg><input type="search" aria-label="Search ${group}" placeholder="Search ${group}"></span></label>
  <label class="filter-control"><span class="control-label">Filter</span><span class="select-shell"><select aria-label="Filter ${group}"><option value="">${all}</option>${options.map(option => `<option>${escape(option)}</option>`).join('')}</select></span></label>
  <span role="status">${count} of ${count} shown</span></div>${body}</div>` : body;
const row = (headers, items, { kind, id }) => `<tr role="row"${kind ? ` data-kind="${escape(kind)}"` : ''}${id ? ` id="${escape(id)}"` : ''}>${items.map((item, index) =>
  `<td role="cell"><span aria-hidden="true" class="cell-label">${escape(headers[index])}</span><div>${item}</div></td>`).join('')}</tr>`;
const severities = ['Critical', 'High', 'Medium', 'Low', 'Informational'];
const phases = data => [['before', data.before], ...(data.after ? [['after', data.after]] : [])];
const phaseName = phase => phase === 'before' ? 'Before' : 'After';

function bar(values, max, kind = '') {
  return `<div class="bars ${kind}" aria-hidden="true">${values.map(n =>
    `<i style="width:${max ? 100 * n / max : 0}%"></i>`).join('')}</div>`;
}

function gauge(phase, { health, coverage }, { blocked, criticalGap = false, showCriticalGap = false }) {
  const limited = coverage !== null && coverage < 100;
  const state = blocked ? 'blocked' : limited || criticalGap ? 'limited' : coverage === null ? 'unavailable' : 'covered';
  // Never round partial coverage up to complete coverage in the label.
  const coverageLabel = coverage === null ? 'N/A' : limited && coverage >= 99.95 ? '<100%' : `${label(coverage)}%`;
  return `<div class="gauge gauge-${phase} ${state}" style="--coverage:${coverage ?? 0}%">
    <div class="gauge-inner"><span class="gauge-phase">${phaseName(phase)}</span>
    <span class="gauge-score"><span>Observed health</span><strong>${health === null ? 'N/A' : `${label(health)}<small>/100</small>`}</strong></span>
    <span class="gauge-evidence"><span>Evidence coverage</span><b>${escape(coverageLabel)}</b></span>${limited ? '<span class="gauge-note">Limited evidence</span>' : coverage === null ? '<span class="gauge-note">No applicable checks</span>' : ''}
    ${blocked ? '<span class="gauge-blocker">Critical blocker</span>' : criticalGap && (!limited || showCriticalGap) ? '<span class="gauge-note">Critical evidence gap</span>' : ''}</div></div>`;
}

function overallGauge(phase, result) {
  return `<div class="score-phase">${gauge(phase, result.overall, {
    blocked: result.critical.length || result.overall.blockers.length,
    criticalGap: result.missing.length > 0,
    showCriticalGap: Boolean(result.atomic),
  })}${plain(`Verified health ${percentage(result.overall.verified)}`)}</div>`;
}

function verification(phase, snapshot) {
  const headers = ['Check', 'Status', 'Evidence'];
  const checks = table(headers, snapshot.verification.map(v =>
    row(headers, [escape(v.check), status(v.status), escape(v.evidence)], { id: anchor(phase, v.id) })).join(''), true);
  return panel(`<h3>${phaseName(phase)} snapshot</h3>
    <dl class="snapshot-meta">${definitionHtml('Captured', time(snapshot.capturedAt))}
    ${definition('Behavioral trials', label(snapshot.behavior.trials))}
    ${definitionHtml('Snapshot SHA-256', `<code>${escape(snapshot.id)}</code>`)}</dl>
    <div class="snapshot-behavior"><div class="row"><h4>Behavior</h4>${status(snapshot.behavior.status)}</div>${plain(snapshot.behavior.summary)}</div>
    <div class="snapshot-checks"><h4>Verification checks</h4>${checks}</div>`, 'snapshot-panel');
}

function outcome(phase, result) {
  return `${status(result?.status)}${result?.evidence.length ? `<div class="evidence-links"><span class="eyebrow">Evidence</span>${result.evidence.map(id =>
    `<a href="#${anchor(phase, id)}">${escape(id)}</a>`).join('')}</div>` : ''}${plain(result?.limitation ?? 'No observation recorded.')}`;
}

function rubricBody(data, stats) {
  const rubric = rubricFor(data.rubricVersion);
  return [...new Set(rubric.criteria.map(c => c.category))].map(category => `<section class="rubric-category">
    <h3>${escape(category)}</h3>${rubric.criteria.filter(c => c.category === category).map(c => `<article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>${escape(c.id)}</code><span>${c.weight} points</span>${c.critical ? tag('Critical', 'fail') : ''}</div>
      <h4>${escape(c.expected)}</h4><dl class="evidence-fields">${definition('Check method', c.method)}${definition('Required evidence', c.evidenceRequired)}
      ${definition('Applicability', c.applicability)}</dl></div>
      <div class="criterion-results${data.after ? ' is-paired' : ''}">${phases(data).map(([phase, p]) =>
        `<div class="criterion-result"><h5 class="eyebrow">${phaseName(phase)} assessment</h5>${outcome(phase, stats[phase].checks[c.id])}</div>`).join('')}</div>
    </article>`).join('')}</section>`).join('');
}

function diagnosticBody(data, stats) {
  const rubric = rubricFor(data.rubricVersion);
  const headers = ['Criterion', 'Applicability', 'Base weight', 'Effective weight', 'Verification method', 'Execution status', 'Result', 'Evidence', 'Limitations'];
  if (data.rubricVersion < 3) return panel(plain('Historical v2 assessment: capability discovery and execution records were not captured. The original score is unchanged.'));
  return (stats.applicabilityChanges.length ? panel(field('Changed applicability', stats.applicabilityChanges.join(', '))
    + field('After coverage on frozen baseline scope', percentage(stats.frozenAfter.coverage))
    + plain('The comparable delta uses only shared evaluated criteria. Removed criteria stay unknown in the frozen baseline view.')) : '')
    + phases(data).map(([phase, p]) => {
      const { checks, overall } = stats[phase];
      const { profile, registry, stack } = p.diagnostics;
      const rows = new Map(registry.map(entry => [entry.id, entry]));
      const atomic = stats[phase].atomic;
      const outcomes = Object.values(atomic ?? checks);
      const count = state => outcomes.filter(entry => entry.status === state).length;
      const executed = method => registry.filter(entry => method.includes(entry.method)).length;
      const unrun = outcomes.filter(entry => entry.reason === 'CHECK_NOT_EXECUTED').length;
      const applicable = outcomes.length - count('NOT_APPLICABLE');
      const registered = outcomes.filter(entry => entry.status !== 'NOT_APPLICABLE' && entry.evidence.length).length;
      const executable = outcomes.filter(o => ['COMPLETED', 'NOT_EXECUTED', 'EXECUTION_FAILED'].includes(o.execution));
      const metrics = [['Total criteria', rubric.criteria.length], ['Applicable criteria', Object.values(checks).filter(o => o.status !== 'NOT_APPLICABLE').length],
        ['Applicable checks', applicable], ['Automatically executed checks', executed(['static'])],
        ['Semantic checks', executed(['semantic', 'independent-review'])], ['Behavioral checks', executed(['behavioral'])], ['Passed', count('PASS')],
        ['Failed', count('FAIL')], ['Unknown', count('UNKNOWN')], ['Not applicable', count('NOT_APPLICABLE')],
        ['Blocked by environment limits', outcomes.filter(entry => ['RUNTIME_UNAVAILABLE', 'TOOL_UNAVAILABLE', 'ACCESS_RESTRICTED',
          'OUTSIDE_AUTHORIZED_SCOPE', 'BUDGET_UNAVAILABLE', 'BEHAVIORAL_TRIAL_REQUIRED', 'VERIFICATION_FAILED_TO_EXECUTE'].includes(entry.reason)).length],
        ['Checks not executed', unrun], ['Evidence registration completeness', `${registered} of ${applicable} applicable checks with linked records`],
        ['Diagnostic execution completeness', unrun || executable.some(o => o.execution === 'EXECUTION_FAILED')
          ? 'Incomplete: checks remain unexecuted or failed to execute' : 'No runnable checks marked unexecuted'],
        ['Execution rate', executable.length ? percentage(100 * executable.filter(o => o.execution === 'COMPLETED').length / executable.length) : 'Unavailable'],
        ['Applicable base weight', label(overall.applicable)], ['Evaluated weight', label(overall.evaluated)],
        ['Passed weight', label(overall.passed)], ['Failed weight', label(overall.failed)], ['Unknown weight', label(overall.unknown)],
        ['Not-applicable weight', label(overall.notApplicable)], ['Verified health', percentage(overall.verified)], ['Upper possible bound', percentage(overall.upper)]];
      const evidence = entry => details(`${entry.id}: ${entry.check}`, field('Method', entry.method) + field('Artifact', entry.artifact)
        + (entry.basis ? field('Observation basis', entry.basis) : '')
        + field('Result', entry.result) + (entry.evidenceType ? field('Evidence type', entry.evidenceType) : '')
        + (entry.sampleSize === undefined ? '' : field('Sample size', entry.sampleSize))
        + (entry.evidenceReferences?.length ? field('Source references', entry.evidenceReferences.join(', ')) : '')
        + `<p>Recorded: ${time(entry.verifiedAt)}</p>` + Object.entries(entry.observations).map(([k, v]) => field(k, v)).join('')
        + plain(entry.limitations.join(' ') || 'No limitations recorded.'));
      return panel(`<h3>${phaseName(phase)} diagnostics</h3><dl class="formula-grid">${metrics.map(([title, value]) => definition(title, value)).join('')}</dl>`
        + field('Behavioral verification', `${p.behavior.status}: ${p.behavior.summary}`)
        + `<h4>Project capabilities</h4>${field('Stack markers', stack.join(', ') || 'None recognized')}`
        + `<dl class="formula-grid">${Object.entries(profile).map(([key, item]) => definition(key, `${item.state}: ${item.evidence}`)).join('')}</dl>`
        + table(headers, (atomic ? atomsFor(rubric.criteria) : rubric.criteria).map(c => {
          const check = (atomic ?? checks)[c.id], excluded = check.status === 'NOT_APPLICABLE';
          return row(headers, [escape(c.id), escape(check.applicability ?? (excluded ? 'Not applicable' : 'Applicable')) + (check.rationale ? plain(check.rationale) : ''), escape(label(c.weight)),
            escape(excluded ? '0' : label(100 * c.weight / overall.applicable)), escape(c.strategy ? `${c.strategy}: ${c.method}` : c.method),
            escape(check.execution ?? (excluded ? 'Excluded' : 'Recorded')) + (check.reason ? plain(check.reason) : ''), status(check.status),
            check.evidence.map(id => rows.has(id) ? evidence(rows.get(id)) : `<a href="#${anchor(phase, id)}">${escape(id)}</a>`).join('') || 'None',
            escape(check.limitation) + (check.measurement ? details('Formula and results', Object.entries(check.measurement).map(([k,v]) =>
              field(k, typeof v === 'number' && !['k', 'tasks', 'trials', 'newPasses', 'uncertainTokens'].includes(k) ? percentage(v * 100) : v ?? 'Unavailable')).join('')) : '')], {});
        }).join(''), true)
        + `<h4>Supporting checks</h4>${registry.filter(entry => !entry.criterionIds.length).map(evidence).join('')}`);
    }).join('');
}

function measurementSections(data, stats) {
  if (data.rubricVersion !== 4) return '';
  const headings = [['PD-', 'Progressive disclosure'], ['MM-', 'Memory management and continuity'],
    ['CE-', 'Context and runtime performance'], ['BE-', 'Behavioral effectiveness']];
  return headings.map(([prefix, title]) => panel(`<h3>${title}</h3>` + phases(data).map(([phase]) => {
    const { atomic, measurements } = stats[phase];
    const summary = prefix === 'CE-' ? measurements.performance : prefix === 'BE-' ? measurements.reliability : null;
    return `<h4>${phaseName(phase)}</h4>` + Object.entries(atomic).filter(([id]) => id.startsWith(prefix))
      .map(([id, check]) => field(id, `${check.status}${check.reason ? ` · ${check.reason}` : ''}`)).join('')
      + (summary ? details('Observed measurements', Object.entries(summary).map(([k,v]) => field(k, v ?? 'Unavailable')).join(''))
        : ['CE-', 'BE-'].includes(prefix) ? plain('No applicable observed measurements registered.') : '');
  }).join('') + (prefix === 'CE-' && stats.performanceChange ? details('Comparable runtime reductions',
    Object.entries(stats.performanceChange).map(([k,v]) => field(k, v === null ? 'Unavailable' : percentage(v * 100))).join('')) : ''))).join('');
}

function inventoryTable(data, stats, skillsOnly) {
  const headers = ['Skill', 'Last modified', 'Age (days)', 'Last validated', 'Freshness', 'Health', 'Action'];
  const byPath = new Map();
  const pending = new Set(stats.pendingFindings);
  const criticalByPhase = {};
  for (const [phase, snapshot] of phases(data)) {
    const byFile = new Map();
    for (const finding of snapshot.findings.filter(f => f.severity === 'Critical')) {
      if (!byFile.has(finding.path)) byFile.set(finding.path, []);
      byFile.get(finding.path).push(finding);
    }
    criticalByPhase[phase] = byFile;
  }
  for (const [phase, snapshot] of phases(data)) for (const file of snapshot.files) {
    if (skillsOnly && file.type !== 'Skill') continue;
    if (!byPath.has(file.path)) byPath.set(file.path, {});
    byPath.get(file.path)[phase] = file;
  }
  const body = [...byPath.entries()].sort(([a], [b]) => a.localeCompare(b, 'en')).map(([path, pair]) => {
    const current = pair.after ?? pair.before;
    const phase = pair.after ? 'after' : 'before';
    const view = stats[phase].artifacts[path];
    const pathLabel = `<code>${escape(path)}</code>`;
    const phaseNote = data.after && !pair.after ? plain('Baseline only') : data.after && !pair.before ? plain('After only') : '';
    const numberDetails = value => data.after ? `${label(pair.before?.[value])} / ${label(pair.after?.[value])}` : label(current[value]);
    const checklist = Object.entries(current.checks ?? {}).map(([id, result]) =>
      `<div class="dimension"><strong class="artifact-check-id">${escape(id)}</strong>${outcome(phase, result)}</div>`).join('');
    const critical = criticalByPhase[phase].get(path) ?? [];
    const artifactHealth = result => result ? `${escape(label(result.health))} · ${escape(percentage(result.coverage))} coverage` : 'Unavailable';
    const health = data.after
      ? field('Before', artifactHealth(stats.before.artifacts[path])) + field('After', artifactHealth(stats.after.artifacts[path]))
      : escape(artifactHealth(view));
    const skillGauges = () => `<div class="skill-gauges">${['before', 'after'].filter(key => pair[key]).map(key => {
      const result = stats[key].artifacts[path];
      return gauge(key, result, {
        blocked: result.blockers.length || criticalByPhase[key].has(path)
          || (key === 'after' && criticalByPhase.before.get(path)?.some(f => pending.has(f.id))),
        criticalGap: result.missingCritical.length > 0,
      });
    }).join('')}</div>`;
    const healthCell = current.type === 'Skill' ? skillGauges()
      : health + (view.blockers.length || critical.length ? tag('Critical finding', 'fail') : '');
    if (skillsOnly) return row(headers, [pathLabel + phaseNote, time(current.lastCommittedModification ?? current.modified), escape(label(current.daysSinceModification)),
      time(current.lastValidated), escape(current.freshness) + (current.freshnessEvidence ? plain(current.freshnessEvidence) : ''), healthCell, escape(current.action)], { kind: current.freshness });
    const detail = `<div class="artifact-facts">${artifactFacts('Scope and activation', definition('Scope', current.scope) +
      definition('Activation', current.inferredActivation) + (current.activationEvidence ? definition('Activation evidence', current.activationEvidence) : '') +
      definition('Skill', current.skill))}${artifactFacts('Timestamps and history', definitionHtml('First observed Git addition', time(current.firstObservedAddition)) +
      definitionHtml('Latest committed modification', time(current.lastCommittedModification)) + definition('History', current.history) +
      definitionHtml('Filesystem modification', time(current.modified)) + definition('Timestamp basis', current.timestampBasis))}${artifactFacts('Content and validation',
      definitionHtml('SHA-256', `<code>${escape(current.sha256)}</code>`) + definition('Lines / words', `${label(current.lines)} / ${label(current.words)}`) +
      definition('Validation', current.validation?.reason))}</div><div class="artifact-checks"><h4>Artifact checks</h4>` +
      (current.references?.length ? `<ul>${current.references.map(ref =>
        `<li>Line ${ref.line}: ${escape(ref.status)}${ref.target ? ` · <code>${escape(ref.target)}</code>` : ''}</li>`).join('')}</ul>` : '') +
      (current.referencesTruncated ? plain('Reference list truncated.') : '') +
      critical.map(f => `<p><a href="#${anchor(phase, f.id)}">${escape(f.title)}</a></p>`).join('') +
      (current.issues?.length ? `<ul>${current.issues.map(issue => `<li>${escape(issue)}</li>`).join('')}</ul>` : '') +
      (checklist ? field('Applicable / passed / failed / unknown checks', [Object.values(current.checks).filter(c => c.status !== 'NOT_APPLICABLE').length,
        ...['PASS', 'FAIL', 'UNKNOWN'].map(state => Object.values(current.checks).filter(c => c.status === state).length)].join(' / ')) + checklist
        : plain('No file-specific assessment recorded.')) + '</div>';
    const comparison = data.after ? ' · before / after' : '';
    return `<article class="artifact-card" data-kind="${escape(current.type)}"><h3>${pathLabel}</h3>${phaseNote}
      <dl class="artifact-summary">${definitionHtml('Type / candidate harness', `${escape(current.type)}${plain(current.candidateHarness)}`)}${definition(`Bytes${comparison}`, numberDetails('bytes'))}
      ${definition(`Estimated tokens${comparison}`, numberDetails('estimatedTokens'))}${definitionHtml('Git', `${escape(current.tracking)}${plain(current.localStatus)}`)}
      ${definitionHtml('Health', healthCell)}${definition('Action', current.action)}</dl>${details('Artifact details', detail)}</article>`;
  }).join('');
  const keys = [...new Set([...byPath.values()].map(pair => (pair.after ?? pair.before)[skillsOnly ? 'freshness' : 'type']))].sort();
  return filters(skillsOnly ? 'skills' : 'inventory', skillsOnly ? 'All freshness states' : 'All artifact types', keys,
    skillsOnly ? table(headers, body, true) : body ? `<div class="artifact-list">${body}</div>` : plain('No entries recorded.'), byPath.size);
}

function findingsTable(rows, phase, currentIds, resolutions, hasAfter) {
  const state = f => !hasAfter || phase === 'after' ? tag('Open')
    : resolutions.has(f.id) ? `<a href="#${anchor('after', resolutions.get(f.id))}">${tag('Resolved', 'pass')}</a>`
      : tag(currentIds.has(f.id) ? 'Still open' : 'Not re-evaluated', 'warn');
  const body = rows.map(f => `<article class="finding" id="${anchor(phase, f.id)}" data-kind="${escape(f.severity)}">
    <div class="row">${tag(f.severity, /Critical|High/.test(f.severity) ? 'fail' : 'warn')}${state(f)}</div>
    <h3>${escape(f.title)}</h3><p class="mono small">${escape(f.path)} · ${escape(f.location)}</p>
    <dl class="evidence-fields">${definition('Scope', f.scope)}${definition('Evidence', f.evidence)}${definition('Impact', f.impact)}
    ${definition('Recommendation', f.recommendation)}${definition('Limitation', f.limitation)}</dl></article>`).join('');
  return filters(`${phaseName(phase).toLowerCase()} findings`, 'All severities', severities,
    body || plain('No findings recorded for this snapshot.'), rows.length);
}

function diffBlock(diff) {
  if (!diff) return plain('No shareable diff supplied.');
  const sections = [];
  let block = [];
  for (const line of redact(diff).split('\n')) {
    if (block.length && (line.startsWith('@@') || block.length === 200)) { sections.push(block); block = []; }
    block.push(line);
  }
  if (block.length) sections.push(block);
  return sections.map((lines, index) => details(`Diff block ${index + 1} of ${sections.length} · ${lines.length} lines`,
    `<pre>${lines.map(line => `<span class="${line.startsWith('+') ? 'add' : line.startsWith('-') ? 'remove' : 'muted'}">${escape(line)}</span>`).join('\n')}</pre>`)).join('');
}

function instructionPreservation(result) {
  const { entries, missingPaths, status: state } = result;
  const counted = action => entries.filter(e => e.status === 'PASS' && e.row?.action === action).length;
  const metrics = [['Material requirements identified', entries.length], ['Preserved unchanged', counted('PRESERVE') + counted('RECOMMEND_ENFORCEMENT')],
    ['Safely rewritten', counted('REWRITE')], ['Relocated', counted('RELOCATE')], ['Consolidated', counted('CONSOLIDATE')],
    ['Scope adjusted', counted('SCOPE')], ['Approved removals', counted('REMOVE_WITH_APPROVAL')],
    ['Awaiting clarification', entries.filter(e => e.awaiting).length], ['Unverified preservation', entries.filter(e => e.status === 'UNKNOWN').length],
    ['Unauthorized changes', entries.filter(e => e.unauthorized).length], ['Critical preservation blockers', result.blockers]];
  const headers = ['Original location', 'Requirement', 'Action', 'Destination', 'Verification', 'Approval'];
  const body = entries.map(({ req, row: applied, status: observed, issues, unknown }) => row(headers, [
    `<code>${escape(req.path)}</code>${plain(req.location)}`,
    `<strong>${escape(req.id)}</strong>${plain(req.summary)}${details('Requirement details', field('Classification', req.category)
      + field('Intent', req.intent) + field('Normative strength', req.strength) + field('Scope', req.scope)
      + field('Before activation', req.activation) + (req.reason ? field('Reason', req.reason) : '')
      + (applied?.resultSummary ? field('After (safe summary)', applied.resultSummary) : '')
      + (applied?.strength ? field('Observed strength', applied.strength) : '')
      + (applied?.activation ? field('Observed activation', applied.activation) : ''))}`,
    escape(applied?.action ?? 'No observed action') + (applied?.action !== req.proposedAction ? field('Proposed', req.proposedAction) : ''),
    escape(applied?.destination ?? (applied?.action === 'REMOVE_WITH_APPROVAL' ? 'Removed' : 'Not verified'))
      + (req.proposedDestination ? field('Proposed destination', req.proposedDestination) : '')
      + field('Expected activation', req.expectedActivation),
    status(observed) + field('Method', req.method) + (issues.length ? `<ul>${issues.map(i => `<li>${escape(i)}</li>`).join('')}</ul>` : '')
      + (unknown.length ? details('Evidence gaps', `<ul>${unknown.map(i => `<li>${escape(i)}</li>`).join('')}</ul>`) : '')
      + (applied && Object.keys(applied.checks).length ? details('Verification evidence', `<ul>${Object.entries(applied.checks).map(([check, id]) =>
        `<li><a href="#${anchor('after', id)}">${escape(check)}</a></li>`).join('')}</ul>`) : ''),
    field('Risk', req.risk) + plain(applied?.approval ?? 'Not established') + (applied?.decision ?
      `<a href="#decision-${escape(applied.decision)}">User decision</a>` : ''),
  ], {})).join('');
  return panel(status(state)
    + (state !== 'PASS' ? `<p class="notice">${state === 'FAIL' ? 'Critical instruction preservation failures were found.'
      : 'Important requirements could not be verified. Do not treat the repair as successfully verified.'}</p>` : '')
    + (!result.complete ? plain('Complete baseline and observed review coverage was not established.') : '')
    + (result.coverageFailed ? plain('A requirement coverage review failed.') : '')
    + (missingPaths.length ? details('Changed paths missing from the frozen ledger',
      `<ul>${missingPaths.map(path => `<li>${escape(path)}</li>`).join('')}</ul>`) : '')
    + `<dl class="formula-grid">${metrics.map(([title, value]) => definition(title, label(value))).join('')}
    ${definition('Frozen obligations to preserve', label(result.counts.required))}
    ${definition('Preservation coverage', result.counts.preservationCoverage === null ? 'Unavailable' : percentage(100 * result.counts.preservationCoverage))}
    ${definition('Mapping completeness', result.counts.mappingCompleteness === null ? 'Unavailable' : percentage(100 * result.counts.mappingCompleteness))}</dl>`
    + table(headers, body, true));
}

function userDecisions(decisions = []) {
  const headers = ['Question', 'Why clarification was necessary', 'Proposal', 'Decision'];
  return panel(table(headers, decisions.map(d => row(headers, [
    `${escape(d.question)}${plain(d.requirements.join(', '))}`, escape(d.reason), escape(d.proposal),
    tag(d.status, d.status === 'APPROVED' ? 'pass' : 'muted') + (d.summary ? plain(d.summary) : '') + `<div>${time(d.recordedAt)}</div>`,
  ], { id: `decision-${d.id}` })).join(''), true));
}

function healthHeadline({ before, after, commonWeight, applicabilityChanges }) {
  const current = after ?? before;
  const health = current.overall.health;
  if (current.critical.length || current.overall.blockers.length) return 'Critical blockers remain.';
  if (health === null) return 'Observed health could not be assessed.';
  if (current.missing.length) return 'Critical evidence is incomplete.';
  if (current.incomplete) return 'Diagnostic execution is incomplete.';
  if (current.atomic && current.overall.unknown > 0) return 'Health is partially verified.';
  if (!after || applicabilityChanges.length || commonWeight !== before.overall.evaluated || commonWeight !== after.overall.evaluated) {
    return `Observed health is ${label(health)} out of 100.`;
  }
  const baseline = label(before.overall.health);
  const latest = label(health);
  if (baseline === latest) return `Health held at ${latest} out of 100.`;
  const direction = health > before.overall.health ? 'improved' : 'declined';
  return `Health ${direction} from ${baseline} to ${latest} out of 100.`;
}

export function render(data, generatedAt = new Date()) {
  const rubric = rubricFor(data.rubricVersion);
  const stats = score(data);
  const current = data.after ?? data.before;
  const currentStats = stats.after ?? stats.before;
  const currentIds = new Set(current.findings.map(f => f.id));
  const resolutions = new Map(data.after?.resolutions?.map(entry => [entry.finding, entry.verification]));
  const removed = data.before.findings.filter(f => resolutions.has(f.id));
  const pendingIds = new Set(stats.pendingFindings);
  const pending = data.before.findings.filter(f => pendingIds.has(f.id));
  const open = [...current.findings, ...pending];
  const changes = data.changes ?? [];
  const contextKeys = [['discovered', 'Total discovered'], ['rootCandidates', 'Root candidates'], ['scopedCandidates', 'Scoped candidates'],
    ['alwaysOn', 'Always-on'], ['skillMetadata', 'Skill metadata'], ['activated', 'Activated instructions'], ['optional', 'Optional knowledge'],
    ['duplicates', 'Duplicate candidates'], ['observedInput', 'Observed input tokens'], ['cachedInput', 'Cached input tokens'],
    ['uncachedInput', 'Uncached input tokens'], ['outputTokens', 'Output tokens'], ['toolCalls', 'Tool calls'],
    ['latencyMs', 'Latency (ms)'], ['costPerSuccess', 'Cost per successful task']];
  const contextValue = x => typeof x === 'string' ? escape(x) : escape(label(x));
  const sameFootprintBasis = data.after && data.before.context.method === data.after.context.method
    && (data.rubricVersion < 4 || stats.comparisonEstablished);
  const comparableFootprint = sameFootprintBasis
    && data.before.context.alwaysOn > 0 && Number.isFinite(data.after.context.alwaysOn);
  const reduction = comparableFootprint ? 100 * (data.before.context.alwaysOn - data.after.context.alwaysOn) / data.before.context.alwaysOn : null;
  const discoveredReduction = sameFootprintBasis && data.before.context.discovered > 0
    ? 100 * (data.before.context.discovered - data.after.context.discovered) / data.before.context.discovered : null;
  const artifactTypes = [...new Set(phases(data).flatMap(([, p]) => Object.keys(p.context.byType)))].sort();
  const footprintMax = Math.max(data.before.context.discovered, data.after?.context.discovered ?? 0, 1);
  const footprintChart = [`<h3>Estimated discovered footprint by type</h3>`,
    ...artifactTypes.map(type => `<div class="dimension"><h3>${escape(type)}</h3>${phases(data).map(([phase, p]) => {
      const value = p.context.byType[type] ?? 0;
      return `${plain(`${phaseName(phase)} · ${label(value)} tokens`)}${bar([value], footprintMax)}`;
    }).join('')}</div>`)].join('');
  const verificationState = stats.instruction.status === 'FAIL' || current.verification.some(v => v.status === 'FAIL') ? 'Failures recorded'
    : data.mode === 'Repair' && stats.instruction.status !== 'PASS' ? 'Preservation unverified'
    : !current.verification.length || current.verification.some(v => v.status === 'UNKNOWN') ? 'Partial / unrun checks'
      : current.verification.some(v => v.status === 'PASS') ? 'All evaluated checks passed' : 'No applicable checks recorded';
  const freshness = Object.fromEntries([...new Set(current.files.filter(f => f.type === 'Skill').map(f => f.freshness))].sort().map(state =>
    [state, current.files.filter(f => f.type === 'Skill' && f.freshness === state).length]));
  const verdict = `<p class="health-verdict"><strong>${escape(currentStats.verdict)}</strong></p>`;
  const dimensions = `<div class="dimension-intro"><div><h3>Weighted evidence by category</h3>
    ${plain('Observed health uses evaluated checks. Bar segments show how the applicable weight was assessed.')}</div>
    <ul class="dimension-legend" aria-label="Evidence legend"><li class="pass">Passed</li><li class="fail">Failed</li><li class="muted">Unknown</li></ul></div>
    ${Object.entries(stats.before.dimensions).map(([category, baseline]) => {
    const weight = rubric.criteria.filter(c => c.category === category).reduce((total, c) => total + c.weight, 0);
    return `<article class="dimension-line"><div class="dimension-title"><span class="weight-label">${weight} / 100</span><h3>${escape(category)}</h3></div>
      <div class="dimension-phases${data.after ? ' is-paired' : ''}">${phases(data).map(([phase]) => {
      const d = phase === 'before' ? baseline : stats.after.dimensions[category];
      return `<div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">${phaseName(phase)}</span>
        <strong>${d.health === null ? (d.applicable ? 'Not evaluated' : 'Not applicable') : `${percentage(d.health)} observed`}</strong></div>
        ${bar([d.passed, d.failed, d.unknown], d.applicable)}
        <div class="dimension-readout"><span>${label(d.passed)} passed / ${label(d.failed)} failed / ${label(d.unknown)} unknown weight</span><span>${percentage(d.coverage)} coverage</span></div></div>`;
    }).join('')}</div></article>`;
  }).join('')}`;
  const nav = ['Overview', 'Health dimensions', 'Context footprint', 'Skill freshness', 'File inventory', 'Findings', 'Instruction conflicts', 'Instruction preservation', 'User decisions', 'Repair ledger', 'Verification', 'Diagnostic execution', 'Methodology', 'Recommendations'];
  const navigation = `<nav class="section-nav" aria-label="Report sections"><span class="eyebrow">On this page</span><ul>${headings.map((id, index) =>
    `<li><a href="#${id}">${nav[index]}</a></li>`).join('')}</ul></nav>`;
  const footprint = phases(data).map(([phase, snapshot]) => `<div class="footprint-phase${phase === 'before' ? ' baseline-bar' : ''}">
    <div class="footprint-label"><span>${phaseName(phase)}</span><strong>${label(snapshot.context.discovered)}</strong></div>
    ${bar([snapshot.context.discovered], footprintMax)}</div>`).join('');
  const body = [
    `<div class="hero"><div class="hero-heading"><div><div class="eyebrow">Workspace diagnostics · ${escape(data.project)}</div><h1>${healthHeadline(stats)}</h1></div>
    <span class="report-status">${escape(verificationState)}</span></div>
    <p class="hero-subtitle">Diagnose your agent. Repair its context. Prove the improvement.</p><div class="metadata">
    <span>Generated: ${time(generatedAt.toISOString())}</span>
    ${[data.scope, `Rubric: v${data.rubricVersion}`, `Run: ${data.runId}`, `Harness: ${data.runtime.harness}`,
      `Version: ${data.runtime.version ?? 'Unknown'}`, `Model: ${data.runtime.model ?? 'Unknown'}`, `Intent: ${data.mode}`]
      .map(value => `<span>${escape(value)}</span>`).join('')}</div>${data.focusedScope ? `<div class="notice">${field('Focused assessment, not overall environment health', data.focusedScope.authority)}</div>` : ''}
    ${data.demo ? '<p class="notice">Demonstration report. All project, measurement and evaluation data are synthetic.</p>' : ''}</div>`,
    navigation,
    section('overview', 'Environment at a glance', `<div class="two-column">${panel(`<h3>Observed health</h3>
      ${plain('Ring shows evidence coverage. Observed health is the pass rate for evaluated checks.')}<div class="score-comparison${data.after ? ' is-comparison' : ''}">
      ${phases(data).map(([phase]) => overallGauge(phase, stats[phase])).join('')}</div>
      <div class="health-summary">${data.after ? `<div><strong class="headline-number">${deltaLabel(stats.delta)}</strong>
        <span class="eyebrow">Comparable score change</span></div><div>${plain(`${label(stats.commonWeight)} common ${data.rubricVersion === 4 ? 'atomic' : 'criterion'} weight`)}
        ${data.rubricVersion === 4 ? plain(`Common coverage: ${percentage(stats.commonCoverage)} of applicable baseline weight`) : ''}
        ${plain(`Evidence coverage change: ${deltaLabel(stats.coverageDelta)}`)}</div>` : plain('No observed after snapshot.')}</div>${verdict}`, 'health-panel')}
      ${panel(`<div class="footprint-heading"><h3>Discovered instruction footprint</h3><span class="eyebrow">Estimated tokens</span></div>
      ${data.after ? `<p class="footprint-headline"><strong class="headline-number">${percentage(discoveredReduction)}</strong><span>static footprint reduction</span></p>` : ''}
      ${footprint}<div class="footprint-notes">${field('Always-on reduction', percentage(reduction))}
      ${plain('Disk-based estimates do not prove runtime token or cost savings.')}
      ${field('Behavioral status', `${current.behavior.status}: ${current.behavior.summary}`)}${field('Runtime evidence', data.runtime.evidence)}</div>`, 'footprint-panel')}</div>
      <div class="metrics">${[['Artifacts inventoried', current.files.length], ['Text artifacts inspected', current.files.filter(f => f.sha256).length],
        ['Files repaired', new Set(changes.map(c => c.path)).size], ['Open findings', open.length],
        ['Critical blockers', new Set([...currentStats.critical, ...currentStats.overall.blockers]).size]].map(([key, value]) =>
        `<div class="metric"><span>${key}</span><strong>${label(value)}</strong></div>`).join('')}</div>`),
    section('dimensions', 'Health dimensions', `${panel(dimensions)}
      <div class="distribution panel"><h3>Finding distribution</h3>${plain('Open counts include baseline findings without closure evidence.')}
      <div class="distribution-grid">${severities.map(level => {
        const count = open.filter(f => f.severity === level).length;
        const resolved = removed.filter(f => f.severity === level).length;
        const tone = level === 'Critical' || level === 'High' ? 'fail' : level === 'Medium' ? 'warn' : 'muted';
        return `<div class="distribution-cell"><h3 class="${tone}">${level}</h3>${plain(`${count} open${data.after ? ` · ${resolved} verified resolved` : ''}`)}${bar([count, resolved], Math.max(open.length + removed.length, 1), 'finding-bars')}</div>`;
      }).join('')}</div></div>`),
    section('footprint', 'Context footprint', panel(phases(data).map(([phase, p]) => field(`${phaseName(phase)} method`, p.context.method)
      + (p.context.observedEvidence ? field('Runtime observation', p.context.observedEvidence) : '')).join('')
      + (artifactTypes.length ? footprintChart : '') + table(['Measurement', ...phases(data).map(([phase]) => phaseName(phase))], contextKeys.map(([key, title]) =>
        `<tr>${cells(escape(title), ...phases(data).map(([, p]) => contextValue(p.context[key])))}</tr>`).join('')
      + artifactTypes.map(type => `<tr>${cells(escape(`Discovered · ${type}`), ...phases(data).map(([, p]) => label(p.context.byType[type] ?? 0)))}</tr>`).join('')))),
    section('freshness', 'Skill freshness', panel((Object.keys(freshness).length ? plain(Object.entries(freshness).map(([key, count]) => `${key}: ${count}`).join(' · ')) : '')
      + inventoryTable(data, stats, true)), 'Age is not proof of obsolescence.'),
    section('inventory', 'File inventory', panel(inventoryTable(data, stats, false))),
    section('findings', 'Findings', phases(data).map(([phase, p]) => panel(`<h3>${phaseName(phase)} snapshot</h3>${findingsTable(p.findings, phase, currentIds, resolutions, !!data.after)}`)).join('')),
    section('conflicts', 'Instruction conflicts', panel(table(['Snapshot', 'Location', 'Scope', 'Evidence', 'Resolution / uncertainty'],
      phases(data).flatMap(([phase, p]) => p.findings.filter(f => f.kind === 'Conflict').map(f => `<tr>${cells(phaseName(phase),
        `<a href="#${anchor(phase, f.id)}">${escape(f.path)} · ${escape(f.location)}</a>`, escape(f.scope), escape(f.evidence),
        escape(f.recommendation) + plain(f.limitation))}</tr>`)).join('')))),
    section('preservation', 'Instruction Preservation', instructionPreservation(stats.instruction)),
    section('decisions', 'User Decisions', userDecisions(data.decisions), 'Safe summaries of approved, clarified, rejected, deferred or unresolved decisions.'),
    section('repairs', 'Repair ledger and diffs', panel(changes.map(c => details(`${c.path}: ${c.action}`,
      field('Previous problem', c.problem) + field('Reason', c.reason) + field('Evidence', c.evidence) + field('Before / after', `${c.before} / ${c.after}`)
      + field('Verification', c.verification) + field('Rollback', c.rollback) + diffBlock(c.diff))).join('') || plain('No changes applied.'))),
    section('verification', 'Verification', phases(data).map(([phase, p]) => verification(phase, p)).join('')),
    section('diagnostics', 'Diagnostic Execution and Evidence Coverage', diagnosticBody(data, stats) + measurementSections(data, stats)),
    section('methodology', 'Assessment methodology', panel('<h3>How scores are calculated</h3>' + plain(data.methodology)
      + `<dl class="formula-grid">${definition('Observed health', 'Passed weight ÷ evaluated weight')}
        ${definition('Evidence coverage', 'Evaluated weight ÷ applicable weight')}
        ${definition('Verified pass coverage', 'Passed weight ÷ applicable weight')}</dl>`
      + plain(`Rubric v${data.rubricVersion}. Do not compare historical scores from other rubric versions. Unknown checks are not passes. Comparisons use only the criteria evaluated in both snapshots. Effective weights normalize applicable base weights to 100 points.`)
      + details('Complete weighted rubric and evidence', rubricBody(data, stats))
      + details('Evidence limitations', phases(data).map(([phase, p]) => field(phaseName(phase), p.limitations.join(' ') || 'None recorded.')).join(''))
      + `<p>References: <a href="https://agentskills.io/specification">Agent Skills</a> · <a href="https://arxiv.org/abs/2602.11988v3">Repository context evaluation</a> · <a href="https://arxiv.org/abs/2602.12670v4">SkillsBench</a> · <a href="https://www.anthropic.com/research/demystifying-evals-for-ai-agents">Agent evaluations</a></p>`)),
    section('recommendations', 'Remaining recommendations', panel(open.length
      ? `<ol>${open.sort((a,b) => severities.indexOf(a.severity) - severities.indexOf(b.severity)).map(f =>
        `<li><a href="#${anchor(data.after && !pendingIds.has(f.id) ? 'after' : 'before', f.id)}">${escape(f.title)}</a>: ${escape(f.recommendation)}</li>`).join('')}</ol>`
      : plain('No actionable findings recorded. Check evidence coverage and unrun verification before drawing conclusions.'))),
  ].join('\n');
  const template = readFileSync(new URL('../assets/report-template.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const scripts = [...template.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  const policy = /script-src 'sha256-[A-Za-z0-9+/=]+'/u;
  const bodySlot = /<!-- REPORT START -->[\s\S]*?<!-- REPORT END -->/u;
  if (scripts.length !== 1 || !policy.test(template) || !bodySlot.test(template)) throw new Error('Invalid local report template.');
  const script = scripts[0][1];
  const hash = createHash('sha256').update(script).digest('base64');
  return template.replace(policy, `script-src 'sha256-${hash}'`)
    .replace(bodySlot, () => `<!-- REPORT START -->\n${body}\n<!-- REPORT END -->`);
}

if (import.meta.main) cli(() => {
  const { positionals } = parseArgs({ allowPositionals: true });
  if (positionals.length !== 2) throw new Error('Usage: node render-report.mjs assessment.json report.html');
  writeFileSync(positionals[1], render(load(positionals[0])), { flag: 'wx', mode: 0o600 });
});
