import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';
import { cli, load, redact } from './common.mjs';
import { conclude, rubricFor, score } from './score.mjs';
import { atomsFor, summarizeExecution } from './assessment-v4.mjs';

const escape = value => redact(String(value ?? 'Not available')).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const number = n => new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(n);
const pct = n => n == null ? 'Not available' : n < 100 && n >= 99.95 ? '<100%' : `${n.toFixed(1)}%`;
const p = text => `<p>${escape(text)}</p>`;
const fact = (name, value) => `<p><strong>${escape(name)}:</strong> ${escape(value)}</p>`;
const details = (name, body) => `<details><summary>${escape(name)}</summary><div class="detail-body">${body}</div></details>`;
const list = (items, tag = 'ul') => `<${tag}>${items.map(item => `<li>${escape(item)}</li>`).join('')}</${tag}>`;
const dataBlock = data => `<pre class="data">${escape(JSON.stringify(data, null, 2))}</pre>`;
const time = iso => iso ? `<time datetime="${escape(iso)}">${escape(iso.replace('T', ' ').replace(/Z$/, ' UTC (+00:00)'))}</time>` : '';
const status = value => `<span class="result ${value.toLowerCase()}">${escape(value.replace('NOT_APPLICABLE', 'Not applicable'))}</span>`;
const phaseLabel = phase => phase === 'before' ? 'Baseline' : 'After';
const isFailed = state => state === 'FAIL';
const known = state => ['PASS', 'FAIL'].includes(state);
const severity = ['Critical', 'High', 'Medium', 'Low', 'Informational'];

function filtered(group, options, body, count) {
  if (!count) return body;
  return `<div data-filter><div class="toolbar" hidden>
    <label>Search ${group}<input type="search"></label>
    <label>Filter ${group}<select><option value="">All</option>${options.map(value => `<option>${escape(value)}</option>`).join('')}</select></label>
    <span role="status">${count} of ${count} shown</span>
    <span class="toolbar-actions"><button type="button" data-toggle-all="open">Expand all</button><button type="button" data-toggle-all="closed">Collapse all</button></span></div>${body}</div>`;
}

function scoreCard(title, view, disclaimer, critical) {
  const tone = critical === 'Blocked' ? 'fail' : view.coverage === 100 && critical === 'No unresolved critical checks' ? 'covered' : 'limited';
  const barClass = tone === 'covered' ? 'is-covered' : tone === 'fail' ? 'is-fail' : 'is-limited';
  const coverage = Math.min(100, Math.max(0, view.coverage ?? 0));
  return `<article class="scorecard ${tone}"><h3>${title}</h3>
    <div class="bar ${barClass}" role="img" aria-label="Evidence coverage ${escape(pct(view.coverage))}"><span style="width:${coverage}%"></span></div>
    <dl><div><dt>Observed health</dt><dd>${escape(pct(view.health))}</dd></div>
    <div><dt>Evidence coverage</dt><dd>${escape(pct(view.coverage))}</dd></div>
    <div><dt>Verified health</dt><dd>${escape(pct(view.verified))}</dd></div></dl>
    <p class="muted">${escape(view.coverage != null && view.coverage < 100 ? 'Limited evidence. ' : '')}Bar shows evidence coverage. ${escape(disclaimer)}</p></article>`;
}

function findingsBody(findings, after, pending) {
  const groups = severity.map(sev => [sev, findings.filter(f => f.severity === sev)]).filter(([, items]) => items.length);
  const body = groups.map(([sev, items]) => `<div class="finding-group" data-group="${escape(sev)}">
    <h3 class="group-title">${escape(sev)} <span class="muted">(${items.length})</span></h3>
    ${items.map(f => `<article class="record" data-kind="${escape(f.severity)}">
    <div class="finding-title"><span class="sev sev-${f.severity.toLowerCase()}">${escape(f.severity)}</span><h3>${escape(f.title)}</h3></div>
    <p class="muted"><code>${escape(f.path)}</code> · ${escape(f.location)}${after && pending.has(f.id) ? ' · Baseline finding, closure unverified' : ''}</p>
    ${fact('Impact', f.impact)}${fact('Action', f.recommendation)}
    ${f.retain ? fact('Keep', f.retain) : ''}${f.recheck ? fact('Verify', f.recheck) : ''}
    ${details('Evidence and scope', p(f.evidence) + fact('Scope', f.scope) + fact('Limitation', f.limitation))}</article>`).join('')}</div>`).join('');
  return filtered('findings', severity, body, findings.length);
}

function inventoryBody(snapshot) {
  const types = [...new Set(snapshot.files.map(file => file.type))].sort();
  const files = snapshot.files.toSorted((a, b) => a.path.localeCompare(b.path, 'en'));
  return files.length ? filtered('inventory', types, files.map(file => `<article class="record" data-kind="${escape(file.type)}">
    <h3><code>${escape(file.path)}</code></h3><p>${escape(file.type)}${file.estimatedTokens == null ? '' : ` · ${number(file.estimatedTokens)} estimated tokens`}
    ${file.type === 'Skill' ? ` · ${escape(file.freshness)}` : ''}</p>
    ${details('Artifact details', (file.modified ? `<p>Filesystem modification: ${time(file.modified)}</p>` : '') + dataBlock(file))}</article>`).join(''), files.length)
    : p('No candidate artifacts were inventoried.');
}

const gapNames = {
  CHECK_NOT_EXECUTED: 'Incomplete diagnostic work',
  RUNTIME_UNAVAILABLE: 'Runtime evidence unavailable',
  BEHAVIORAL_TRIAL_REQUIRED: 'Behavioral trials not performed',
  ACCESS_RESTRICTED: 'Access restricted',
  OUTSIDE_AUTHORIZED_SCOPE: 'Outside authorized access',
  USER_CLARIFICATION_REQUIRED: 'User clarification required',
  TOOL_UNAVAILABLE: 'Tool unavailable',
  VERIFICATION_FAILED_TO_EXECUTE: 'Execution failure',
  BUDGET_UNAVAILABLE: 'Budget unavailable',
  INSUFFICIENT_EVIDENCE: 'Evidence insufficient',
};

function diagnostics(snapshot, scored, rubric, phase) {
  const checks = scored.atomic ?? scored.checks;
  const atoms = scored.atomic ? atomsFor(rubric.criteria) : rubric.criteria;
  const criteria = new Map(rubric.criteria.map(c => [c.id, c]));
  const registry = new Map(snapshot.diagnostics?.registry?.map(record => [record.id, record]));
  const nonRegistry = new Map(snapshot.verification.filter(record => !registry.has(record.id)).map(record => [record.id, record]));
  // Count atomic outcomes once. The execution denominator includes completed,
  // failed and outstanding runnable checks, not blocked or excluded checks.
  const checked = atoms.filter(a => checks[a.id]);
  const states = ['PASS', 'FAIL', 'UNKNOWN', 'NOT_APPLICABLE'];
  const counts = states.map(state => checked.filter(a => checks[a.id].status === state).length);
  const { completed, attempted, runnable } = summarizeExecution(checks);
  const label = a => `${criteria.get(a.criterion ?? a.id).expected}${a.criterion ? ` · ${a.id.split('.')[1]}` : ''}`;
  const item = a => {
    const check = checks[a.id];
    const records = check.evidence.map(id => registry.get(id) ?? nonRegistry.get(id)).filter(Boolean);
    const top = records.find(row => row.result === check.status) ?? records[0];
    const hint = top?.observations?.observation;
    const method = top?.method ?? a.method;
    return `<article class="record" data-kind="${escape(check.status)}"><h4>${escape(label(a))}</h4>
      <p>${status(check.status)} <span class="muted">${escape(method)}</span></p>
      ${hint ? p(hint) : known(check.status) ? p(check.limitation) : ''}
      ${details('Supporting evidence', fact('Check', a.id) + fact('Applicable weight', check.status === 'NOT_APPLICABLE' ? 0 : number(a.weight))
        + fact('Required evidence', a.types?.join(', ') ?? a.evidenceRequired)
        + (check.rationale ? fact('Applicability', `${check.applicability}: ${check.rationale}`) : '')
        + fact('Limitation', check.limitation) + (check.measurement ? dataBlock(check.measurement) : '')
        + (records.length ? records.map(row => `<p><a href="#${phase}-${escape(row.id)}">${escape(row.check)}</a></p>`).join('') : ''))}</article>`;
  };
  const groups = Map.groupBy(checked.filter(a => checks[a.id].status === 'UNKNOWN'), a => checks[a.id].reason ?? 'INSUFFICIENT_EVIDENCE');
  const gaps = [...groups.entries()].sort(([a], [b]) => a === 'CHECK_NOT_EXECUTED' ? -1 : b === 'CHECK_NOT_EXECUTED' ? 1 : 0)
    .map(([reason, entries]) => details(`${gapNames[reason] ?? reason} (${entries.length})`, entries.map(item).join(''))).join('');
  const measured = checked.filter(a => known(checks[a.id].status)).sort((a,b) => Number(isFailed(checks[b.id].status)) - Number(isFailed(checks[a.id].status)));
  const summary = `<dl class="count-list">${states.map((state, i) => `<div><dt>${['Passed', 'Failed', 'Unknown', 'Not applicable'][i]}</dt><dd>${counts[i]}</dd></div>`).join('')}</dl>
    <div class="distribution" aria-hidden="true">${counts.map((n, i) => `<span class="${states[i].toLowerCase()}" style="flex:${n || 0}"${n ? '' : ' hidden'}></span>`).join('')}</div>
    <p class="muted">${checked.length} ${scored.atomic ? 'atomic checks' : 'recorded criteria'} total.</p>
    ${scored.atomic ? fact('Execution completeness', `${completed} of ${runnable} runnable checks completed (${attempted} executed or attempted). Blocked and excluded checks are outside this denominator.`) : ''}`;
  const allEvidence = [...registry.values(), ...nonRegistry.values()];
  const profile = snapshot.diagnostics?.profile;
  const technical = details(`${phaseLabel(phase)} evidence registry (${allEvidence.length})`, allEvidence.map(row =>
    `<details id="${phase}-${escape(row.id)}"><summary>${escape(row.check)} · ${escape(row.result ?? row.status)}</summary><div class="detail-body">${dataBlock(row)}</div></details>`).join('')
    || p('No registry records.'))
    + (profile ? details(`${phaseLabel(phase)} capability profile`, dataBlock({ profile, stack: snapshot.diagnostics.stack, comparisonBasis: snapshot.diagnostics.comparisonBasis })) : '')
    + details(`${phaseLabel(phase)} assessment calculations`, dataBlock({
      overall: scored.overall, views: scored.views, dimensions: scored.dimensions, behavior: snapshot.behavior,
      context: snapshot.context, limitations: snapshot.limitations, capturedAt: snapshot.capturedAt, snapshot: snapshot.id,
      ...(snapshot.diagnostics?.attempts ? { attempts: snapshot.diagnostics.attempts } : {}),
      ...(snapshot.diagnostics?.repeatedTrials ? { repeatedTrials: snapshot.diagnostics.repeatedTrials } : {}),
    }))
    + (checked.some(a => checks[a.id].status === 'NOT_APPLICABLE') ? details(`${phaseLabel(phase)} excluded checks`, checked.filter(a => checks[a.id].status === 'NOT_APPLICABLE').map(item).join('')) : '');
  const applicableCount = checked.filter(a => checks[a.id].status !== 'NOT_APPLICABLE').length;
  return { summary, gaps, measured: measured.length ? filtered('checks', ['PASS', 'FAIL'], measured.map(item).join(''), measured.length) : '', technical,
    counts: { passed: counts[0], failed: counts[1], unknown: counts[2], notApplicable: counts[3], total: checked.length, applicable: applicableCount } };
}

function categoryTable(scored) {
  const dimensions = Object.entries(scored.dimensions ?? {}).filter(([, v]) => v.applicable > 0);
  if (!dimensions.length) return '';
  const rows = dimensions.map(([name, v]) => {
    const coverage = Math.min(100, Math.max(0, v.coverage ?? 0));
    const tone = v.coverage === 100 && v.failed === 0 ? 'is-covered' : v.failed > 0 && v.coverage === 100 ? 'is-fail' : 'is-limited';
    const failedNote = v.failed > 0 ? `<div class="cell-note">${number(v.failed)} failed weight</div>` : '<div class="cell-ok">No failed checks</div>';
    const critNote = v.missingCritical?.length ? `<div class="cell-note">${v.missingCritical.length} critical unverified</div>` : '';
    return `<tr><th scope="row">${escape(name)}</th>
      <td class="num">${escape(pct(v.health))}</td>
      <td><div class="bar ${tone}" role="img" aria-label="Evidence coverage ${escape(pct(v.coverage))} for ${escape(name)}"><span style="width:${coverage}%"></span></div></td>
      <td class="num">${escape(pct(v.coverage))}</td>
      <td class="num">${escape(pct(v.verified))}${failedNote}${critNote}</td></tr>`;
  }).join('');
  return `<h3>Diagnostic categories</h3><div class="table-wrap"><table>
    <caption>Category health is observed health within that category; coverage shows how much applicable weight was actually evaluated. A high health score with low coverage is not a pass.</caption>
    <thead><tr><th scope="col">Category</th><th scope="col" class="num">Observed health</th><th scope="col">Evidence coverage</th><th scope="col" class="num">Coverage</th><th scope="col" class="num">Verified health</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

function tokenDistribution(snapshot) {
  const byType = Object.entries(snapshot.context.byType ?? {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const total = byType.reduce((sum, [, v]) => sum + v, 0);
  if (!total) return '';
  return `<h3>Instruction token distribution</h3><div class="table-wrap"><table>
    <caption>Estimated tokens by artifact type (ceil(bytes / 4) per file). Estimates describe files on disk, not measured runtime consumption.</caption>
    <thead><tr><th scope="col">Artifact type</th><th scope="col">Share of discovered footprint</th><th scope="col" class="num">Estimated tokens</th><th scope="col" class="num">Share</th></tr></thead>
    <tbody>${byType.map(([type, n]) => `<tr><th scope="row">${escape(type)}</th>
      <td><div class="bar" role="img" aria-label="${escape(type)}: ${escape(pct(100 * n / total))} of discovered footprint"><span style="width:${Math.min(100, 100 * n / total)}%"></span></div></td>
      <td class="num">${number(n)}</td><td class="num">${escape(pct(100 * n / total))}</td></tr>`).join('')}
    <tr><th scope="row">Discovered total</th><td></td><td class="num">${number(total)}</td><td class="num">100.0%</td></tr></tbody></table></div>
    ${snapshot.context.duplicates ? fact('Duplicate instruction tokens', `${number(snapshot.context.duplicates)} estimated tokens in duplicate content`) : ''}
    ${snapshot.context.scopedCandidates ? fact('Scoped instruction candidates', `${number(snapshot.context.scopedCandidates)} estimated tokens`) : ''}`;
}

function contextBody(snapshot, scored) {
  const atom = scored.atomic;
  const measure = (id, name) => atom?.[id]?.measurement?.value != null
    ? fact(name, pct(100 * atom[id].measurement.value)) : p(`${name} was not established.`);
  const continuity = snapshot.diagnostics?.registry.find(row => row.criterionIds[0] === 'MM-01'
    && row.checkId === 'continuity' && row.result === atom?.['MM-01.continuity']?.status);
  const freshness = Map.groupBy(snapshot.files.filter(file => file.type === 'Skill'), file => file.freshness);
  return `<div class="split"><div><h3>Context footprint</h3>${fact('Discovered instruction footprint', `${number(snapshot.context.discovered)} estimated tokens`)}
    ${fact('Root instruction candidates', `${number(snapshot.context.rootCandidates)} estimated tokens`)}
    ${fact('Skill discovery metadata', `${number(snapshot.context.skillMetadata)} estimated tokens`)}
    <p class="muted">Static estimates, not runtime token usage.</p></div>
    <div><h3>Progressive disclosure</h3>${measure('PD-01.placement', 'Placement correctness')}
    ${measure('PD-02.reachability', 'Required knowledge reachability')}
    <h3>Memory strategy</h3>${continuity ? p(continuity.observations.observation ?? continuity.limitations.join(' '))
      : p('Continuity sources have not been established by evidence. A custom memory system is not required.')}</div></div>
    ${freshness.size ? p(`Skill freshness: ${[...freshness].map(([state, files]) => `${files.length} ${state.toLowerCase()}`).join('; ')}. Age alone does not establish staleness.`) : ''}
    ${details(`Skill and instruction inventory (${number(snapshot.files.length)} artifacts)`, inventoryBody(snapshot))}
    ${tokenDistribution(snapshot)}`;
}

function changeBody(data, stats) {
  const before = data.before.context, after = data.after.context;
  const basis = data.before.diagnostics?.comparisonBasis;
  const comparable = before.method === after.method && (data.rubricVersion < 4 || stats.comparisonEstablished
    || (basis && basis === data.after.diagnostics?.comparisonBasis
      && data.before.diagnostics.registry.some(r => r.id === 'CD-scan' && r.result === 'PASS')
      && data.after.diagnostics.registry.some(r => r.id === 'CD-scan' && r.result === 'PASS')));
  const reduction = comparable && before.discovered > 0 ? ` (${pct(100 * (before.discovered - after.discovered) / before.discovered)} reduction)` : '';
  const { entries, missingPaths, counts, status: preservation } = stats.instruction;
  return fact('Instruction preservation', preservation)
    + (preservation === 'UNKNOWN' ? p('Important requirements could not be verified.') : '')
    + fact('Discovered instruction footprint', `${number(before.discovered)} → ${number(after.discovered)} estimated tokens${reduction}`)
    + p(comparable ? 'Disk estimates do not establish runtime savings.' : 'Comparable scope and method were not established.')
    + (stats.delta === null ? '' : fact('Comparable score change', `${number(stats.delta)} pp over ${number(stats.commonWeight)} points`))
    + data.changes.map(change => `<article class="record"><h3>${escape(change.action)}</h3><p><code>${escape(change.path)}</code></p>
      ${fact('Problem', change.problem)}${fact('Reason', change.reason)}${fact('Before / after', `${change.before} → ${change.after}`)}
      ${fact('Verification', change.verification)}${fact('Rollback', change.rollback)}${details('Change evidence', p(change.evidence))}
      ${change.diff ? details('Diff', `<pre tabindex="0" aria-label="Scrollable diff">${escape(change.diff)}</pre>`) : ''}</article>`).join('')
    + details('Instruction Preservation', dataBlock({ counts, missingPaths })
      + entries.map(entry => details(entry.req.summary, list([...entry.issues, ...entry.unknown])
        + Object.entries(entry.row?.checks ?? {}).map(([key, id]) => `<p><a href="#after-${escape(id)}">${escape(key)}</a></p>`).join('')
        + dataBlock(entry))).join(''));
}

export function render(data, generatedAt = new Date()) {
  const stats = score(data), conclusion = conclude(data, stats);
  const phase = data.after ? 'after' : 'before';
  const scored = stats[phase], snapshot = data[phase], rubric = rubricFor(data.rubricVersion);
  const current = diagnostics(snapshot, scored, rubric, phase);
  const baseline = data.after ? diagnostics(data.before, stats.before, rubric, 'before') : null;
  const critical = conclusion.verdict === 'BLOCKED' ? 'Blocked' : conclusion.missing.length ? 'Essential evidence missing' : 'No unresolved critical checks';
  const performance = scored.measurements?.performance;
  const perfLabels = { attempts: 'Observed attempts', input: 'Input tokens', output: 'Output tokens', medianLatencyMs: 'Median latency (ms)',
    p95LatencyMs: '95th-percentile latency (ms)', tokensPerSuccess: 'Tokens per success', costPerSuccessMicrounits: 'Cost per success (microunits)' };
  const viewMethod = scored.views ? Object.entries(scored.views).map(([name, view]) =>
    details(`${name === 'configuration' ? 'Configuration' : 'Runtime and behavioral'} view v${view.version}: ${number(view.applicable)} applicable points`,
      fact('Evaluated / applicable weight', `${number(view.evaluated)} / ${number(view.applicable)}`)
      + fact('Methods', view.methods.join(', ')) + list(view.checks))).join('') : p('Historical assessment. No v4 evidence views are computed.');
  const sections = [
    ['overview', 'Overview', `<h3 class="verdict">${escape(conclusion.verdict)}</h3>${p(conclusion.state)}
      ${conclusion.strengths.length ? p(`Verified strengths: ${conclusion.strengths.join('; ')}.`) : ''}${p(conclusion.changeSummary)}
      ${conclusion.actionable.length ? `<h3>Top actions</h3>${list(conclusion.actionable.slice(0, 3).map(f => `${f.path}: ${f.recommendation}`), 'ol')}` : ''}
      ${fact('Critical status', critical)}${conclusion.missing.length ? details('Essential verification still needed', list(conclusion.missing)) : ''}
      ${fact('Confirmed findings', `${conclusion.actionable.length} actionable, ${conclusion.findings.length - conclusion.actionable.length} informational`)}
      <div class="metrics-wrap"><dl class="metrics">
        <div><dt>Overall observed health</dt><dd>${escape(pct(scored.overall.health))}</dd><dd class="metric-note">Complete assessment</dd></div>
        <div><dt>Evidence coverage</dt><dd>${escape(pct(scored.overall.coverage))}</dd><dd class="metric-note">of applicable weight evaluated</dd></div>
        <div><dt>Passed / failed</dt><dd>${current.counts.passed} / ${current.counts.failed}</dd><dd class="metric-note">atomic checks${data.rubricVersion >= 4 ? '' : ' (criteria)'}</dd></div>
        <div><dt>Unverified</dt><dd>${current.counts.unknown}</dd><dd class="metric-note">of ${current.counts.applicable} applicable</dd></div>
      </dl></div>
      <div class="split">${scored.views ? scoreCard('Configuration health', scored.views.configuration, 'Configuration evidence only; does not prove runtime safety or performance.', critical) : ''}
        ${scoreCard('Complete assessment', scored.overall, 'Uses all applicable rubric checks.', critical)}</div>`],
    ['context', 'Context and skills', contextBody(snapshot, scored)],
    ...(categoryTable(scored) ? [['categories', 'Diagnostic categories', categoryTable(scored)]] : []),
    ['findings', 'Findings', conclusion.findings.length ? findingsBody(conclusion.findings, data.after, new Set(stats.pendingFindings))
      : p(scored.overall.failed > 0 ? 'No separate findings were authored. Check the failed verification results below.' : 'No actionable findings were recorded within the evaluated scope.')],
    ...(data.changes?.length ? [['changes', 'Changes', changeBody(data, stats)]] : []),
    ['verification', 'Verification', current.summary + fact('Behavioral verification', conclusion.behavior)
      + (snapshot.behavior.trials ? fact('Observed trials', snapshot.behavior.trials) : '')
      + (performance ? Object.entries(perfLabels).filter(([key]) => performance[key] != null).map(([key, label]) => fact(label, number(performance[key]))).join('')
        : p('No runtime performance telemetry was registered.'))
      + (scored.incomplete ? '<p class="notice">Safe diagnostic work remains outstanding. This is a partial audit.</p>' : '')
      + (conclusion.configFailures.length ? '<h3>Failed configuration checks</h3>' + list(conclusion.configFailures) : '')
      + current.gaps + (current.measured ? details('Completed check outcomes', current.measured) : '')],
    ['recommendations', 'Recommendations', (data.decisions?.length ? details('User Decisions', data.decisions.map(d =>
      `<article class="record"><h3>${escape(d.question)}</h3>${fact('Status', d.status)}${p(d.reason)}${fact('Proposal', d.proposal)}${d.summary ? p(d.summary) : ''}</article>`).join('')) : '')
      + p(conclusion.next) + (conclusion.configFailures.length && !conclusion.actionable.length ? list(conclusion.configFailures) : '')
      + details('Technical details', `<h3>Methodology</h3>${p(data.methodology)}
        ${p(`Rubric v${data.rubricVersion}. Observed health = passed ÷ evaluated weight; evidence coverage = evaluated ÷ applicable weight; verified health = passed ÷ applicable weight. Percentages multiply these ratios by 100.`)}
        ${fact('Complete applicable weight', `${number(scored.overall.applicable)} points`)}${viewMethod}
        ${scored.views ? details('Runtime and behavioral verification scores', dataBlock(scored.views.runtime)) : ''}
        ${details('Run and runtime identity', dataBlock({ runId: data.runId, runtime: data.runtime, focusedScope: data.focusedScope }))}
        ${current.technical}
        ${baseline ? details('Baseline diagnostics', baseline.summary + baseline.gaps + baseline.measured + baseline.technical
          + details('Baseline inventory', inventoryBody(data.before))
          + details('Baseline findings', findingsBody(data.before.findings, false, new Set()))) : ''}
        ${stats.applicabilityChanges.length ? fact('Applicability changes', stats.applicabilityChanges.join(', ')) : ''}
        ${stats.frozenAfter ? details('After scores on frozen baseline scope', dataBlock(stats.frozenAfter)) : ''}
        ${data.after?.resolutions?.length ? details(`${data.after.resolutions.length} verified resolved`, dataBlock(data.after.resolutions)) : ''}
        ${details('Rubric definitions', dataBlock(rubric))}
        <p>Research: <a href="https://agentskills.io/specification">Agent Skills</a> · <a href="https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/">Context engineering for Claude 5</a> · <a href="https://www.anthropic.com/research/effective-context-engineering-for-ai-agents">Context engineering</a> · <a href="https://developers.openai.com/blog/eval-skills">Skill evaluation</a> · <a href="https://www.anthropic.com/research/demystifying-evals-for-ai-agents">Agent evaluations</a> · <a href="https://arxiv.org/abs/2410.10813">LongMemEval</a></p>`)],
  ];
  const gitMeta = data.git ?? snapshot.gitMeta ?? null;
  const gitBranch = gitMeta?.branch ?? data.branch ?? null;
  const gitCommit = gitMeta?.commit ?? gitMeta?.sha ?? data.commit ?? null;
  const body = `<header class="report-header"><p class="eyebrow">Context Doctor · ${escape(data.mode)} · ArcForge v0.5.6</p>
    <h1>${escape(data.project)}</h1><p>${escape(data.scope)} · ${escape(data.runtime.harness)} · Rubric v${data.rubricVersion}</p>
    <dl class="meta-list">
      <div><dt>Generated: ${time(generatedAt.toISOString())}</dd></div>
      ${gitBranch ? `<div><dt>Branch</dt><dd>${escape(gitBranch)}</dd></div>` : ''}
      ${gitCommit ? `<div><dt>Commit</dt><dd><code>${escape(String(gitCommit).slice(0, 12))}</code></dd></div>` : ''}
      ${data.runId ? `<div><dt>Run</dt><dd>${escape(data.runId)}</dd></div>` : ''}
    </dl>
    ${data.focusedScope ? `<p class="notice">Focused scope: ${escape(data.focusedScope.authority)}</p>` : ''}
    ${data.demo ? '<p class="notice">Demonstration report. All project and evidence data are synthetic.</p>' : ''}</header>
    <nav class="section-nav" aria-label="Report sections">${sections.map(([id, title]) => `<a href="#${id}">${title}</a>`).join('')}</nav>
    ${sections.map(([id, title, content]) => `<section id="${id}" aria-labelledby="${id}-title"><h2 id="${id}-title">${title}</h2>${content}</section>`).join('\n')}`;
  const template = readFileSync(new URL('../assets/report-template.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const scripts = [...template.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  const policy = /script-src 'sha256-[A-Za-z0-9+/=]+'/u;
  const bodySlot = /<!-- REPORT START -->[\s\S]*?<!-- REPORT END -->/u;
  if (scripts.length !== 1 || !policy.test(template) || !bodySlot.test(template)) throw new Error('Invalid local report template.');
  const hash = createHash('sha256').update(scripts[0][1]).digest('base64');
  return template.replace(policy, `script-src 'sha256-${hash}'`)
    .replace(bodySlot, () => `<!-- REPORT START -->\n${body.replace(/^[\t ]+$/gm, '')}\n<!-- REPORT END -->`);
}

if (import.meta.main) cli(() => {
  const { positionals } = parseArgs({ allowPositionals: true });
  if (positionals.length !== 2) throw new Error('Usage: node render-report.mjs assessment.json report.html');
  writeFileSync(positionals[1], render(load(positionals[0])), { flag: 'wx', mode: 0o600 });
});
