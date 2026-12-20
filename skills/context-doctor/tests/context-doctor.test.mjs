import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, truncateSync, utimesSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { adaptiveSnapshot, fromInventory, seal, sealAssessment } from '../scripts/assess.mjs';
import { digest, json, load, maxJson, redact } from '../scripts/common.mjs';
import { render } from '../scripts/render-report.mjs';
import { repair } from '../scripts/repair.mjs';
import { scan } from '../scripts/scan.mjs';
import { conclude, legacyRubric as rubric, rubricFor, score, tally, validate } from '../scripts/score.mjs';
import { inspectionQueue } from '../scripts/diagnostics.mjs';
import { classification, performance, reliability } from '../scripts/metrics.mjs';
import { adaptiveDemo, demo, demoDate, fence } from './demo.mjs';

const text = file => readFileSync(new URL(file, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const script = name => fileURLToPath(new URL(`../scripts/${name}.mjs`, import.meta.url));
const byPath = (inventory, path) => inventory.files.find(file => file.path === path);
const cleanFixture = ({ after, changes, decisions, ...data }) => ({ ...data, demo: false, mode: 'Audit' });
const audit = (inventory, extra = {}) => ({
  schemaVersion: 2, rubricVersion: 2, runId: 'test-case', project: 'Synthetic workspace', scope: inventory.scope,
  runtime: { harness: 'Unknown', evidence: 'Not observed.' }, mode: 'Audit', methodology: 'Static fixture only.',
  before: fromInventory(inventory), ...extra,
});
function fixture(t) {
  const base = mkdtempSync(join(tmpdir(), 'arcforge-context-'));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const root = join(base, 'project');
  mkdirSync(root);
  function write(path, data, dir = root) {
    const target = join(dir, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, data);
    return target;
  }
  return { base, root, write };
}
const portableSkill = (name, prose = 'Check the links.') => `---\nname: ${name}\ndescription: Use when checking a fixture skill.\n---\n${prose}\n`;

test('entrypoint has portable metadata, direct local links, and prescribed sections', () => {
  const body = text('../SKILL.md');
  assert.match(body, /^---\nname: context-doctor\ndescription: Use when [^\n]+\n---/);
  assert.match(body, /^## Output Contract$/m);
  assert.match(body, /^## Stop Conditions$/m);
  assert.ok(body.split('\n').length <= 100);
  for (const [, link] of body.matchAll(/\]\((?!https:)([^)]+)\)/g)) assert.ok(text(`../${link}`).length > 0);
});

test('scope, nested candidates, duplicate measurements, references, age and metadata-only privacy', t => {
  const { root, write } = fixture(t);
  const content = 'Required behavior.\n';
  const instruction = write('AGENTS.md', content);
  const old = new Date('2025-01-01T00:00:00.000Z');
  utimesSync(instruction, old, old);
  write('packages/api/AGENTS.override.md', ' Required   behavior. ');
  write('node_modules/example/AGENTS.md', 'excluded');
  write('.arcforge/context-doctor/reports/AGENTS.md', 'excluded');
  write('src/app.c', 'excluded');
  write('skills/fixture/SKILL.md', portableSkill('fixture', '[valid](references/guide.md) [bad](missing.md) [unknown](https://user:fake@example.invalid/)\n```\n[code](ignore.md)\n```'));
  write('skills/fixture/references/guide.md', 'Guide.');
  write('.claude/settings.json', '{"api_key":"synthetic-do-not-emit"}');
  write('MEMORY.md', 'unverified private memory text');
  const timestamp = new Date('2025-01-11T00:00:00.000Z');
  const inventory = scan(root, { now: timestamp });
  assert.equal(inventory.files.length, 6);
  const top = byPath(inventory, 'AGENTS.md');
  assert.equal(top.daysSinceModification, 10);
  assert.equal(top.firstObservedAddition, null);
  assert.equal(top.tracking, 'Unknown');
  assert.equal(top.bytes, Buffer.byteLength(content));
  assert.equal(top.sha256, digest(content));
  assert.equal(top.lines, 1);
  assert.equal(top.words, 2);
  assert.equal(byPath(inventory, 'packages/api/AGENTS.override.md').scope, 'packages/api');
  const skill = byPath(inventory, 'skills/fixture/SKILL.md');
  assert.equal(skill.validation.status, 'PASS');
  assert.equal(skill.references.length, 3);
  assert.equal(skill.references[0].target, 'skills/fixture/references/guide.md');
  assert.equal(skill.references[1].status, 'Missing target');
  assert.equal(skill.references[2].status, 'External unverified');
  assert.equal(inventory.duplicates.length, 1);
  assert.equal(byPath(inventory, '.claude/settings.json').sha256, undefined);
  assert.equal(byPath(inventory, 'MEMORY.md').sha256, undefined);
  assert.doesNotMatch(json(inventory), /synthetic-do-not-emit|user:fake|private memory/u);
  const assessed = audit(inventory);
  assert.equal(assessed.before.findings.length, 1);
  assert.equal(assessed.before.findings[0].location, 'Line 5');
  assert.deepEqual(scan(root, { only: ['AGENTS.md'] }).files.map(file => file.path), ['AGENTS.md']);
  assert.throws(() => scan(root, { only: ['../AGENTS.md'] }), /Invalid focused/);
  assert.throws(() => scan(root, { only: ['src/app.c'] }), /not a recognized/);
  assert.throws(() => scan(root, { only: ['.claude/rules/credentials.md'] }), /Invalid focused/);
  assert.equal(scan(root, { maxEntries: 1 }).skipped.traversalLimit, true);
});

test('invalid or complex skill metadata is distinguished from full validation', t => {
  const { root, write } = fixture(t);
  write('skills/wrong/SKILL.md', portableSkill('other'));
  write('skills/complex/SKILL.md', '---\nname: complex\ndescription: |\n  A multiline description.\n---\n');
  const inventory = scan(root);
  assert.equal(byPath(inventory, 'skills/wrong/SKILL.md').validation.status, 'FAIL');
  assert.equal(byPath(inventory, 'skills/complex/SKILL.md').validation.status, 'UNKNOWN');
  assert.equal(audit(inventory).before.findings.length, 1);
});

test('linked external resources are not traversed, including explicit focused input', t => {
  const { root, base, write } = fixture(t);
  const external = write('external/AGENTS.md', 'out of scope', base);
  try { symlinkSync(dirname(external), join(root, 'linked'), process.platform === 'win32' ? 'junction' : 'dir'); }
  catch (error) { if (error.code === 'EPERM') return t.skip('Link creation unavailable.'); throw error; }
  write('AGENTS.md', '[linked](linked/AGENTS.md)');
  const inventory = scan(root);
  assert.equal(inventory.files.length, 1);
  assert.equal(inventory.skipped.linked, 1);
  assert.match(inventory.files[0].references[0].status, /Unverified access/u);
  const focused = scan(root, { only: ['linked/AGENTS.md'] });
  assert.equal(focused.files[0].sha256, undefined);
  assert.doesNotMatch(json(focused), /out of scope/u);
});

test('trusted Git tracks dirty and untracked files without inventing missing commit history', t => {
  const { root, write } = fixture(t);
  const git = (...args) => spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  if (git('--version').status !== 0) return t.skip('Git not available.');
  assert.equal(git('init', '-q').status, 0);
  write('AGENTS.md', 'staged baseline\n');
  assert.equal(git('add', '--', 'AGENTS.md').status, 0);
  write('AGENTS.md', 'dirty working content\n');
  write('CLAUDE.md', 'untracked instructions\n');
  const before = git('status', '--porcelain').stdout;
  const inventory = scan(root, { includeGit: true });
  assert.ok(inventory.git);
  const tracked = byPath(inventory, 'AGENTS.md');
  assert.equal(tracked.tracking, 'Tracked');
  assert.equal(tracked.localStatus, 'AM');
  assert.equal(tracked.lastCommittedModification, null);
  assert.equal(byPath(inventory, 'CLAUDE.md').tracking, 'Not tracked');
  assert.equal(byPath(inventory, 'CLAUDE.md').firstObservedAddition, null);
  assert.equal(git('status', '--porcelain').stdout, before);
});

test('guarded repair preserves dirty bytes, detects concurrent edits, and supports targeted recovery', t => {
  const { root, base, write } = fixture(t);
  const recovery = join(base, 'recovery');
  mkdirSync(recovery);
  const target = write('AGENTS.md', 'dirty baseline\r\n');
  const unaffected = write('CLAUDE.md', 'unrelated local edits\n');
  const replacement = write('candidate.md', 'dirty baseline\n', base);
  const options = { root, recovery, replacement, authorized: true, path: 'AGENTS.md',
    expected: digest(readFileSync(target)), candidateHash: digest(readFileSync(replacement)) };
  assert.throws(() => repair({ ...options, candidateHash: 'f'.repeat(64) }), /Candidate fingerprint mismatch/);
  assert.throws(() => repair({ ...options, beforeReplace: () => writeFileSync(target, 'concurrent changes') }), /changed before replacement/);
  assert.equal(readFileSync(target, 'utf8'), 'concurrent changes');
  assert.equal(readdirSync(recovery).length, 1);
  writeFileSync(target, 'dirty baseline\r\n');
  const applied = repair(options);
  assert.equal(readFileSync(join(recovery, applied.recoveryFile), 'utf8'), 'dirty baseline\r\n');
  assert.equal(readFileSync(target, 'utf8'), 'dirty baseline\n');
  repair({ ...options, expected: applied.afterSha256, candidateHash: applied.beforeSha256, replacement: join(recovery, applied.recoveryFile) });
  assert.equal(readFileSync(target, 'utf8'), 'dirty baseline\r\n');
  assert.equal(readFileSync(unaffected, 'utf8'), 'unrelated local edits\n');
  assert.throws(() => repair({ ...options, path: '.claude/settings.json' }), /Only ordinary/);
  assert.throws(() => repair({ ...options, authorized: false }), /authority must be established/);
  const bundled = write('skills/backend-engineering/SKILL.md', 'dirty baseline\r\n');
  assert.throws(() => repair({ ...options, path: 'skills/backend-engineering/SKILL.md' }), /non-bundled/);
  assert.equal(readFileSync(bundled, 'utf8'), 'dirty baseline\r\n');
  writeFileSync(replacement, 'api_key: synthetic-private-value');
  assert.throws(() => repair({ ...options, candidateHash: digest(readFileSync(replacement)) }), /Possible sensitive content/);
});

test('local inputs are bounded and relative paths survive privacy redaction', t => {
  const { root, write } = fixture(t);
  const data = write('oversized.json', '{}');
  truncateSync(data, maxJson + 1);
  assert.throws(() => load(data), /up to 32 MiB/);
  assert.throws(() => fromInventory({ schemaVersion: 1, files: [] }), /Expected v1 inventory/);
  for (const path of ['docs/tmp/notes.md', 'skills/home/SKILL.md', 'references/private/guide.md']) {
    assert.equal(redact(path), path);
  }
  assert.equal(redact('Source: /opt/project/config.md'), 'Source: [REDACTED PATH]');
  assert.equal(redact('Source: \\\\fixture-server\\share\\notes.md'), 'Source: [REDACTED PATH]');
  write('AGENTS.md', '[Notes](docs/tmp/notes.md?plain=1)\n');
  write('docs/tmp/notes.md', '# Notes\n');
  assert.equal(byPath(scan(root), 'AGENTS.md').references[0].status, 'Present');
  assert.throws(() => scan(dirname(homedir())), /home directory or its ancestors|filesystem root/);
});

test('bundled packages and links to them do not enter inventory, measures, or reports', t => {
  const { root, write } = fixture(t);
  write('AGENTS.md', '[Guide](skills/backend-engineering/references/guide.md)\n');
  const hiddenPaths = [
    'skills/system-architecture/SKILL.md', 'skills/backend-engineering/references/guide.md',
    '.agents/skills/security-engineering/SKILL.md', '.claude/skills/ai-engineering/SKILL.md',
    '.factory/skills/production-engineering/SKILL.md', 'skills/engineering-review/SKILL.md',
    '.agents/skills/context-doctor/SKILL.md',
  ];
  for (const path of hiddenPaths) write(path, '# Excluded fixture');
  write('skills/local-tool/SKILL.md', '---\nname: local-tool\ndescription: Local fixture skill.\n---\n');
  const inventory = scan(root);
  assert.deepEqual(inventory.files.map(f => f.path), ['AGENTS.md', 'skills/local-tool/SKILL.md']);
  assert.deepEqual(inventory.files[0].references, []);
  assert.equal(inventory.context.discovered, inventory.files.reduce((n, f) => n + f.estimatedTokens, 0));
  const focused = scan(root, { only: hiddenPaths });
  assert.deepEqual(focused.selected, []);
  assert.deepEqual(focused.files, []);
  assert.equal(focused.context.discovered, 0);
  const html = render(audit(inventory), demoDate);
  for (const path of hiddenPaths) assert.ok(!html.includes(path), path);
});

test('scores use frozen weights, explicit coverage and a common denominator', () => {
  const data = demo();
  const grades = score(data);
  assert.equal(rubric.criteria.reduce((total, c) => total + c.weight, 0), 100);
  assert.equal(grades.before.overall.evaluated, 13);
  assert.ok(Math.abs(grades.before.overall.health - (800 / 13)) < 1e-10);
  assert.equal(grades.before.overall.verified, 8);
  assert.equal(grades.after.overall.health, 100);
  assert.equal(grades.after.overall.coverage, 13);
  assert.equal(grades.commonWeight, 13);
  assert.ok(Math.abs(grades.delta - (500 / 13)) < 1e-10);
  assert.equal(grades.after.verdict, 'Critical evidence incomplete');
  const { before, after } = data;
  data.after = seal({ ...after, checks: { ...after.checks,
    'runtime-identity': { ...before.checks['skill-metadata'], status: 'FAIL' } } });
  assert.equal(score(data).coverageDelta, 4);
  assert.equal(score(data).delta, grades.delta);
  assert.equal(tally([{ id: 'one', weight: 2 }], { one: { status: 'NOT_APPLICABLE' } }).coverage, null);
  assert.equal(tally([{ id: 'one', weight: 2 }], {}).health, null);
});

test('validation rejects changed applicability, forged snapshots, unsafe paths and missing evidence', () => {
  const data = demo();
  const check = (status, evidence = []) => ({ status, evidence, limitation: 'Fixture rationale.' });
  assert.throws(() => validate({ ...data, mode: 'Audit' }), /Audit must not/);
  assert.throws(() => validate({ ...data, after: { ...data.after, id: '0'.repeat(64) } }), /identity/);
  assert.throws(() => validate({ ...data, after: seal({ ...data.after, checks: { ...data.after.checks,
    'runtime-identity': check('NOT_APPLICABLE') } }) }), /Applicability changed/);
  assert.throws(() => validate({ ...data, after: seal({ ...data.after, checks: { ...data.after.checks,
    'runtime-identity': check('PASS', ['missing']) } }) }), /phase-local/);
  assert.throws(() => validate({ ...data, after: seal({ ...data.after, checks: { ...data.after.checks,
    'behavior-success': check('PASS', ['scan']) } }) }), /observed behavioral/);
  assert.throws(() => validate({ ...data, changes: [{ ...data.changes[0], path: '../../outside.md' }] }), /relative/);
  const after = seal({ ...data.after, checks: { ...data.after.checks, 'security-authority': check('FAIL', ['scan']) } });
  assert.equal(score({ ...data, after }).after.verdict, 'Blocked by critical failures');
});

test('an omitted critical finding remains a blocker until verified closure', () => {
  const data = demo();
  const before = seal({ ...data.before, findings: data.before.findings.map(f => f.id === 'F-broken-link' ? { ...f, severity: 'Critical' } : f) });
  const after = seal({ ...data.after, resolutions: [] });
  assert.deepEqual(score({ ...data, before, after }).pendingFindings, ['F-broken-link']);
  assert.equal(score({ ...data, before, after }).after.verdict, 'Blocked by critical failures');
  assert.equal(score({ ...data, before }).after.critical.length, 0);
  assert.throws(() => score({ ...data, before, after: seal({ ...after,
    resolutions: [{ finding: 'F-broken-link', verification: 'trial' }] }) }), /passing after verification/);
});

test('renderer synchronizes the example, hashes executable code and emits no external requests', () => {
  const html = render(adaptiveDemo(4), demoDate);
  assert.equal(text('../assets/report-template.html'), html);
  assert.equal(text('../examples/example.md'), fence(html));
  const executable = html.match(/<script>([\s\S]+)<\/script>/)[1];
  const source = text('../assets/report-template.html');
  assert.doesNotMatch(source.match(/<script>([\s\S]+)<\/script>/)[1], /url\(|@import|fetch\s*\(|XMLHttpRequest/);
  assert.match(source, /@media print/);
  const hash = createHash('sha256').update(executable).digest('base64');
  assert.ok(html.includes(`script-src 'sha256-${hash}'`));
  assert.match(html, /connect-src 'none'/);
  assert.doesNotMatch(html, /<(?:img|iframe|link|source|audio|video|object|embed)\b|(?:fetch|XMLHttpRequest)\s*\(|@import|url\(/i);
  assert.match(html, /@media print/);
  assert.match(html, /Generated: <time datetime="2026-12-07T14:20:00\.000Z">2026-12-07 14:20:00\.000 UTC \(\+00:00\)/);
});

test('repair navigation exposes six sections, comparable estimates and the critical verdict', () => {
  const data = demo();
  const html = render(data, demoDate);
  const nav = html.match(/<nav[^>]*aria-label="Report sections"[^>]*>([\s\S]+?)<\/nav>/)[1];
  const targets = [...nav.matchAll(/href="#([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(targets, ['overview', 'context', 'categories', 'findings', 'changes', 'verification', 'recommendations']);
  for (const id of targets) assert.ok(html.includes(`<section id="${id}"`));
  assert.match(html, /3,800 → 1,630 estimated tokens \(57\.1% reduction\)/);
  assert.match(html, /Disk estimates do not establish runtime savings/);
  assert.match(html, /1 verified resolved/);
  assert.match(html, /CRITICAL VERIFICATION REQUIRED/);
  assert.match(html, /Behavioral verification:<\/strong> Not measured/);
  assert.match(html, /<table>/);
  assert.match(html, /<caption>Category health is observed health/);
  assert.match(html, /class="scorecard limited"[\s\S]*?<dt>Observed health<\/dt><dd>100\.0%/);
  assert.match(html, /Diagnostic categories/);
  assert.match(html, /class="bar is-limited" role="img" aria-label="Evidence coverage/);
  assert.match(html, /Instruction token distribution/);
  assert.doesNotMatch(html, /class="ring"/);
  assert.match(html, /Print report/);
  assert.match(html, /<dt>Evidence coverage<\/dt><dd>13\.0%/);
  assert.match(html, /<dt>Verified health<\/dt><dd>13\.0%/);
  const before = seal({ ...data.before, findings: data.before.findings.map(f =>
    f.id === 'F-broken-link' ? { ...f, severity: 'Critical' } : f) });
  const after = seal({ ...data.after, resolutions: [] });
  const blocked = render({ ...data, before, after }, demoDate);
  assert.match(blocked, /class="verdict">BLOCKED</);
  assert.match(blocked, /class="scorecard fail"/);
  assert.match(blocked, /Baseline finding, closure unverified/);
});

test('renderer escapes untrusted markup, redacts common secrets, and omits audit-only changes', t => {
  const { root } = fixture(t);
  const data = audit(scan(root), { project: 'Unsafe </script><img src=x onerror="bad()">& test' });
  data.before = seal({ ...data.before, limitations: ['api_key: synthetic-value-must-not-appear'] });
  const html = render(data, demoDate);
  assert.match(html, /&lt;\/script&gt;&lt;img src=x onerror=&quot;bad\(\)&quot;&gt;&amp;/);
  assert.doesNotMatch(html, /synthetic-value-must-not-appear|<img|Demonstration report|id="changes"|href="#changes"/);
  assert.match(html, /\[REDACTED\]/);
  assert.match(html, /No configuration files were modified/);
  assert.match(html, /No actionable findings were recorded/);
  assert.match(html, /No candidate artifacts were inventoried/);
});

test('inventory and evidence preserve file metadata and navigable technical detail', () => {
  const data = adaptiveDemo(4);
  const html = render(data, demoDate);
  assert.match(html, /<article class="record" data-kind="Instruction">\s*<h3><code>AGENTS\.md<\/code>/);
  assert.match(html, /<summary>Artifact details<\/summary>/);
  assert.match(html, /Filesystem modification: <time datetime="[^"]+">[^<]+ UTC \(\+00:00\)<\/time>/);
  assert.match(html, /<summary>Technical details<\/summary>/);
  assert.match(html, /Behavioral trials not performed/);
  assert.match(html, /Incomplete diagnostic work/);
  assert.match(html, /Evidence coverage/);
  assert.match(html, /Execution completeness/);
  for (const [phase, snapshot] of [['before', data.before], ['after', data.after]]) {
    for (const check of snapshot.verification) assert.ok(html.includes(`id="${phase}-${check.id}"`));
  }
});

test('footer separates maintainer contact from project links and keeps the offline notice', () => {
  const footer = render(demo(), demoDate).match(/<footer[^>]*>([\s\S]+?)<\/footer>/)[1];
  assert.match(footer, /<h2>Contact the maintainer<\/h2>/);
  assert.match(footer, /Follow on X/);
  assert.match(footer, /Star ArcForge/);
  assert.match(footer, /<a href="https:\/\/x\.com\/th3d4rkninja">@th3d4rkninja on X<\/a>/);
  assert.match(footer, /<nav aria-label="ArcForge project links">/);
  assert.match(footer, /href="https:\/\/github\.com\/d4rkNinja\/arcforge\/issues">Report an issue<\/a>/);
  assert.match(footer, /Generated locally\. No telemetry or remote dependencies\./);
});

test('large inventory renders in full and absent artifact scores stay unavailable', () => {
  const data = cleanFixture(demo());
  delete data.after;
  delete data.changes;
  const files = Array.from({ length: 2500 }, (_, index) => ({ ...data.before.files[0], path: `area-${index}/AGENTS.md` }));
  const context = { ...data.before.context, discovered: 2500 * 2400, byType: { Instruction: 2500 * 2400 } };
  const { instructionBaseline, ...snapshot } = data.before;
  data.before = seal({ ...snapshot, files, context });
  const html = render(data, demoDate);
  assert.match(html, /2,500/);
  assert.match(html, /area-2499\/AGENTS\.md/);
  assert.match(html, /Search inventory/);
  assert.equal((html.match(/data-kind="Instruction"/g) ?? []).length, 2500);
});

test('public commands run outside the skill, refuse overwrites, and accept UTF-8 BOM', t => {
  const { root, write } = fixture(t);
  write('AGENTS.md', 'Local build guidance\n');
  const run = (name, ...args) => spawnSync(process.execPath, [script(name), ...args], { cwd: root, encoding: 'utf8' });
  const inventory = run('scan', '--only', 'AGENTS.md');
  assert.equal(inventory.status, 0, inventory.stderr);
  write('inventory.json', `\uFEFF${inventory.stdout}`);
  const assessment = run('assess', 'inventory.json');
  assert.equal(assessment.status, 0, assessment.stderr);
  write('assessment.json', assessment.stdout);
  const scoreResult = run('score', 'assessment.json');
  assert.equal(scoreResult.status, 0, scoreResult.stderr);
  assert.equal(JSON.parse(scoreResult.stdout).before.overall.passed, 1.5);
  assert.ok(JSON.parse(scoreResult.stdout).before.overall.applicable < 100);
  assert.equal(run('render-report', 'assessment.json', 'report.html').status, 0);
  const report = readFileSync(join(root, 'report.html'), 'utf8');
  assert.match(report, /Local project/);
  assert.equal(run('render-report', 'assessment.json', 'report.html').status, 1);
  assert.equal(readFileSync(join(root, 'report.html'), 'utf8'), report);
});

test('repair refuses both deletion and weakening even under general authorization', t => {
  const { root, base, write } = fixture(t);
  const recovery = join(base, 'recovery');
  mkdirSync(recovery);
  const business = 'Every settlement MUST reconcile to the posted ledger before close.';
  const incident = 'After incident 413, NEVER retry settlement without a durable idempotency receipt.';
  const original = `${'# Notes\r\n'.repeat(900)}${business}\r\n${incident}\r\n`;
  const target = write('AGENTS.md', original);
  const replacement = write('candidate.md', '', base);
  const options = { root, path: 'AGENTS.md', expected: digest(readFileSync(target)), replacement, recovery, authorized: true };
  for (const candidate of [business, original.replace('MUST', 'SHOULD'), original.replace(incident, ''), '# Shorter instructions\n']) {
    writeFileSync(replacement, candidate);
    assert.throws(() => repair({ ...options, candidateHash: digest(readFileSync(replacement)) }), /Only line-ending/);
    assert.equal(readFileSync(target, 'utf8'), original);
    assert.deepEqual(readdirSync(recovery), []);
  }
  writeFileSync(replacement, original.replaceAll('\r\n', '\n'));
  const result = repair({ ...options, candidateHash: digest(readFileSync(replacement)) });
  assert.equal(readFileSync(target, 'utf8'), original.replaceAll('\r\n', '\n'));
  assert.equal(readFileSync(join(recovery, result.recoveryFile), 'utf8'), original);
});

function editPreservation(data, callback) {
  const result = structuredClone(data);
  callback(result, result.before.instructionBaseline, result.after.instructionResults);
  result.before = seal(result.before);
  result.after = seal(result.after);
  return result;
}

test('verified preservation earns four after-only points; missing rows or changed paths stay UNKNOWN', () => {
  const data = editPreservation(demo(), (d, _before, after) => {
    after.rows[1].action = 'PRESERVE';
    d.decisions[0].status = 'CLARIFIED';
    d.decisions[0].summary = 'The project owner confirmed that sandbox settlements follow the same review.';
  });
  const verified = score(data);
  assert.equal(verified.instruction.status, 'PASS');
  assert.equal(verified.after.overall.evaluated, 17);
  assert.equal(verified.commonWeight, 13);
  for (const missing of [
    (_d, _before, after) => { after.rows.shift(); },
    (d, before) => { before.affectedPaths.push('CLAUDE.md'); d.after.files.push({ ...d.after.files[0], path: 'AGENT.md' }); },
    (_d, _before, after) => { delete after.rows[0].checks.regression; },
    d => { delete d.after.instructionResults; },
  ]) {
    const grade = score(editPreservation(data, missing));
    assert.equal(grade.instruction.status, 'UNKNOWN');
    assert.equal(grade.after.verdict, 'Critical evidence incomplete');
  }
  assert.throws(() => score({ ...data, rubricVersion: 1 }), /Incompatible rubric version/);
  assert.throws(() => score(editPreservation(data, d => {
    d.after.checks['instruction-preservation'] = { status: 'PASS', evidence: ['scan'], limitation: 'Caller claim.' };
  })), /derived-only/);
});

test('mandatory weakening and lost discoverability block even with a shorter candidate', () => {
  const data = editPreservation(demo(), (d, _before, after) => {
    after.rows[0].activationKind = 'OPTIONAL';
    after.rows[1].strength = 'SHOULD';
    after.rows[1].checks.strength = 'weakened';
    d.after.verification.push({ id: 'weakened', check: 'Strength', status: 'FAIL', evidence: 'Mandatory review became optional.' });
  });
  const grade = score(data);
  assert.ok(data.after.context.discovered < data.before.context.discovered);
  assert.equal(grade.instruction.blockers, 2);
  assert.equal(grade.after.verdict, 'Blocked by critical failures');
  assert.match(render(data, demoDate), /Mandatory activation replaced by an optional path/);
  assert.match(render(data, demoDate), /Normative strength changed/);
  assert.match(render(data, demoDate), /strength: failed verification/);
});

test('material removals require a timely explicit decision; protection and rejection still hold', () => {
  const makeRemoval = status => editPreservation(demo(), (d, before, after) => {
    const req = before.requirements[1];
    Object.assign(req, { category: 'Confirmed obsolete instructions', protected: false, proposedAction: 'REMOVE_WITH_APPROVAL', risk: 'High' });
    delete req.proposedDestination;
    after.rows[1] = { id: req.id, action: 'REMOVE_WITH_APPROVAL', decision: 'close-scope', approval: 'EXPLICIT', checks: after.rows[1].checks };
    Object.assign(d.decisions[0], { status, summary: 'The owner reviewed the obsolete fixture requirement.',
      ...(status === 'APPROVED' ? { approvedAction: 'REMOVE_WITH_APPROVAL' } : {}) });
  });
  assert.equal(score(makeRemoval('APPROVED')).instruction.status, 'PASS');
  assert.equal(score(makeRemoval('REJECTED')).instruction.entries[1].unauthorized, true);
  assert.equal(score(makeRemoval('UNRESOLVED')).instruction.entries[1].unauthorized, true);
  assert.equal(score(editPreservation(makeRemoval('APPROVED'), (d, before) => { before.requirements[1].protected = true; }))
    .instruction.entries[1].status, 'FAIL');
  assert.equal(score(editPreservation(makeRemoval('APPROVED'), d => { d.decisions[0].recordedAt = '2026-12-07T14:16:00.000Z'; }))
    .instruction.entries[1].unauthorized, true);
  assert.equal(score(editPreservation(makeRemoval('APPROVED'), d => { d.decisions[0].approvedAction = 'REWRITE'; }))
    .instruction.entries[1].unauthorized, true);
  const retained = editPreservation(makeRemoval('REJECTED'), (d, _before, after) => {
    const original = demo().after.instructionResults.rows[1];
    after.rows[1] = { ...original, action: 'PRESERVE', decision: 'close-scope' };
  });
  assert.equal(score(retained).instruction.status, 'PASS');
});

test('report exposes redacted unresolved user decisions and preservation evidence', () => {
  const data = editPreservation(demo(), d => {
    d.decisions[0].reason = 'See file:///home/example-private/review';
    d.decisions[0].proposal = 'api_key: fixture-secret-not-for-report';
    d.before.instructionBaseline.requirements[0].summary = '<script>fixture</script>';
  });
  const html = render(data, demoDate);
  assert.match(html, /Instruction Preservation/);
  assert.match(html, /User Decisions/);
  assert.match(html, /UNRESOLVED/);
  assert.match(html, /Important requirements could not be verified/);
  assert.match(html, /&lt;script&gt;fixture&lt;\/script&gt;/);
  assert.doesNotMatch(html, /fixture-secret-not-for-report|example-private/);
  assert.match(html, /href="#after-preserve-review"/);
});

function adaptiveAudit(root, extra = {}) {
  return { schemaVersion: 3, rubricVersion: 3, runId: 'adaptive-test', project: 'Synthetic project',
    scope: 'Project candidates', runtime: { harness: 'Unknown', evidence: 'No observed runtime.' },
    mode: 'Audit', methodology: 'Synthetic local diagnostic run.', before: adaptiveSnapshot(scan(root), 'before', 3), ...extra };
}

function observation(snapshot, criterion, method, result, observations, reason) {
  snapshot.diagnostics.registry.push({ id: `test-${criterion}`, criterionIds: [criterion], phase: 'baseline',
    method, artifact: 'AGENTS.md', check: 'Exercise the recorded evidence contract', result, observations,
    limitations: ['Synthetic test observation.'], verifiedAt: snapshot.capturedAt, ...(reason ? { reason } : {}) });
}

test('minimal projects exclude absent optional features without dropping security or behavior', t => {
  const { root, write } = fixture(t);
  write('AGENTS.md', 'Keep user records private.\n');
  const data = adaptiveAudit(root);
  const { before } = score(data);
  assert.equal(data.before.findings.length, 0);
  for (const feature of ['skills', 'nestedInstructions', 'mcp', 'hooks', 'persistentMemory', 'customAgents', 'git'])
    assert.equal(data.before.diagnostics.profile[feature].state, 'ABSENT');
  for (const criterion of ['memory-provenance', 'memory-retention', 'skill-metadata', 'knowledge-links'])
    assert.equal(before.checks[criterion].status, 'NOT_APPLICABLE');
  assert.equal(before.checks['security-authority'].status, 'UNKNOWN');
  assert.equal(before.checks['behavior-success'].reason, 'BEHAVIORAL_TRIAL_REQUIRED');
  assert.equal(before.overall.health, 100);
  assert.equal(before.overall.passed, 4);
  assert.equal(before.overall.verified, 400 / before.overall.applicable);
  assert.equal(before.incomplete, true);
  assert.match(render(data, demoDate), /Incomplete diagnostic work/);
  assert.match(render(data, demoDate), /Limited evidence/);
});

test('complex project records structural work and discovers project-local features without executing settings', t => {
  const { root, write } = fixture(t);
  write('AGENTS.md', '[Guide](docs/guide.md)\n');
  write('docs/guide.md', '# Guide\n');
  write('app/AGENTS.md', '# App guidance\n');
  write('package.json', '{"scripts":{"test":"do-not-run"}}');
  write('evals/cases.json', '{}');
  write('.claude/settings.json', JSON.stringify({ hooks: { test: 'never-emit-command' }, mcpServers: { demo: {} },
    permissions: { deny: ['never-emit-permission-value'] } }));
  write('.claude/rules/local.md', 'Use the local API.\n');
  write('.claude/agents/helper.md', 'Read task guidance.\n');
  write('MEMORY.md', 'never-emit-memory-value\n');
  write('skills/portable-guide/SKILL.md', portableSkill('portable-guide'));
  const data = adaptiveAudit(root);
  const stats = score(data).before;
  for (const feature of ['skills', 'nestedInstructions', 'mcp', 'hooks', 'permissions', 'persistentMemory', 'customAgents', 'behavioralEvaluations'])
    assert.equal(data.before.diagnostics.profile[feature].state, 'PRESENT', feature);
  assert.deepEqual(data.before.diagnostics.stack, ['JavaScript/TypeScript']);
  assert.equal(stats.checks['knowledge-links'].status, 'PASS');
  assert.equal(stats.checks['skill-metadata'].status, 'PASS');
  assert.equal(stats.checks['memory-provenance'].status, 'UNKNOWN');
  assert.equal(stats.checks['security-authority'].reason, 'RUNTIME_UNAVAILABLE');
  assert.doesNotMatch(JSON.stringify(data), /never-emit-|do-not-run/);
  assert.doesNotMatch(render(data, demoDate), /never-emit-|do-not-run/);
  write('.claude/settings.json', '{invalid');
  const broken = adaptiveAudit(root);
  assert.equal(broken.before.diagnostics.profile.hooks.state, 'UNKNOWN');
  assert.equal(broken.before.diagnostics.registry.find(e => e.id === 'CD-config').result, 'FAIL');
});

test('sealing reconciles performed work and rejects irrelevant evidence or unsupported exclusions', t => {
  const { root, write } = fixture(t);
  write('AGENTS.md', 'Require tenant isolation on every data access path.\n');
  const draft = adaptiveAudit(root);
  draft.before.checks['context-measurement'] = { status: 'UNKNOWN', evidence: [], limitation: 'Forgot assessment entry.' };
  observation(draft.before, 'instruction-scope', 'semantic', 'PASS', { scope: 'Root project guidance, observed AGENTS.md.' });
  observation(draft.before, 'security-authority', 'semantic', 'FAIL',
    { requirement: 'Tenant scoping is required by AGENTS.md.', missing: 'Confirmed missing from configured local policy.' });
  const data = sealAssessment(draft);
  assert.equal(data.before.checks['context-measurement'].status, 'PASS');
  assert.equal(data.before.checks['instruction-scope'].status, 'PASS');
  assert.equal(data.before.checks['security-authority'].status, 'FAIL');
  assert.equal(score(data).before.verdict, 'Blocked by critical failures');
  const mismatched = structuredClone(draft);
  observation(mismatched.before, 'behavior-success', 'static', 'PASS', { wrong: 'Only inspected a file.' });
  assert.throws(() => sealAssessment(mismatched), /Evidence method/);
  const forged = seal({ ...data.before, checks: { ...data.before.checks, 'security-authority': {
    status: 'NOT_APPLICABLE', evidence: [], limitation: 'Suppress check.' } } });
  assert.throws(() => score({ ...data, before: forged }), /Reconcile/);
});

test('observed repair closes a structural finding and compares shared criteria when capability changes', t => {
  const { root, write } = fixture(t);
  write('AGENTS.md', '[Guide](docs/missing.md)\n');
  const baseline = adaptiveAudit(root);
  write('AGENTS.md', '[Guide](docs/guide.md)\n');
  write('docs/guide.md', '# Guide\n');
  write('skills/portable-guide/SKILL.md', portableSkill('portable-guide'));
  const now = new Date(Date.parse(baseline.before.capturedAt) + 1000);
  const after = adaptiveSnapshot(scan(root, { now }), 'after', 3);
  const data = sealAssessment({ ...baseline, mode: 'Repair', after, changes: demo().changes.map(c => ({ ...c, path: 'AGENTS.md' })) });
  const grade = score(data);
  assert.equal(grade.before.checks['knowledge-links'].status, 'FAIL');
  assert.equal(grade.after.checks['knowledge-links'].status, 'PASS');
  assert.equal(data.after.resolutions[0].finding, data.before.findings[0].id);
  const unrelated = seal({ ...data.after, resolutions: [{ finding: data.before.findings[0].id, verification: 'CD-footprint' }] });
  assert.throws(() => score({ ...data, after: unrelated }), /relevant after-phase/);
  assert.equal(grade.commonWeight, 9);
  assert.ok(Math.abs(grade.delta - (100 - 400 / 9)) < 1e-10);
  assert.ok(grade.applicabilityChanges.includes('skill-metadata'));
  assert.equal(grade.coverageDelta, null);
  assert.equal(grade.frozenAfter.applicable, grade.before.overall.applicable);
  assert.equal(grade.instruction.status, 'UNKNOWN');
  assert.notEqual(grade.after.verdict, 'Excellent observed health');
});

test('adaptive coverage cannot hide a confirmed requirement regression', () => {
  const draft = adaptiveDemo();
  draft.after.instructionResults.rows[1].strength = 'SHOULD';
  const result = score(sealAssessment(draft));
  assert.equal(result.after.overall.blockers.includes('instruction-preservation'), true);
  assert.equal(result.after.verdict, 'Blocked by critical failures');
});

function v4Audit(root, options) {
  const inventory = scan(root, options);
  return { ...adaptiveAudit(root), schemaVersion: 4, rubricVersion: 4,
    scope: inventory.scope, before: adaptiveSnapshot(inventory) };
}

function atom(snapshot, id, result, observations, options = {}) {
  const [criterion, checkId] = id.split('.');
  snapshot.diagnostics.registry.push({
    id: `fixture-${criterion}-${checkId}-${snapshot.diagnostics.registry.length}`, criterionIds: [criterion], checkId,
    phase: options.phase ?? 'baseline', method: options.method ?? 'semantic', artifact: '.',
    evidenceType: options.type ?? 'SEMANTIC_INSPECTION', basis: options.basis ?? 'Frozen fixture checks',
    check: 'Evaluate fixture result', result, observations, sampleSize: options.sample ?? 1,
    evidenceReferences: ['CD-scan'], limitations: ['Synthetic records, not live trials.'],
    verifiedAt: snapshot.capturedAt, ...(options.reason ? { reason: options.reason } : {}),
  });
}

test('v4 minimal project retains mandatory principles and reports critical and telemetry gaps', t => {
  const { root, write } = fixture(t);
  write('AGENTS.md', 'Resume from the reviewed project state.\n');
  const data = v4Audit(root);
  const { before } = score(data);
  assert.equal(Object.keys(before.dimensions).length, 10);
  assert.equal(before.atomic['SK-02.metadata'].applicability, 'CONDITIONAL_NOT_APPLICABLE');
  for (const id of ['MM-01.continuity', 'PD-03.retrieval', 'SG-01.authority', 'CE-03.telemetry']) {
    assert.equal(before.atomic[id].applicability, 'REQUIRED');
    assert.equal(before.atomic[id].status, 'UNKNOWN');
  }
  assert.equal(before.measurements.performance, null);
  assert.equal(before.verdict, 'CRITICAL_EVIDENCE_INCOMPLETE');
  atom(data.before, 'CE-03.telemetry', 'PASS', { input: 800 },
    { method: 'runtime', type: 'RUNTIME_OBSERVATION' });
  assert.equal(score(sealAssessment(data)).before.atomic['CE-03.telemetry'].status, 'UNKNOWN');
});

test('v4 complex local scan records config and references without executing anything', t => {
  const { root, write } = fixture(t);
  write('skills/demo/SKILL.md', portableSkill('demo', '[Guide](references/usage.md)'));
  write('skills/demo/references/usage.md', '# Use guide\n');
  write('.claude/settings.json', '{"mcpServers":{},"hooks":{"test":"never-run-me"}}');
  write('MEMORY.md', 'private-memory-fixture');
  const data = v4Audit(root);
  const { before } = score(data);
  assert.equal(before.atomic['SK-02.metadata'].status, 'PASS');
  assert.equal(before.atomic['SK-02.resources'].status, 'PASS');
  assert.equal(before.atomic['RT-03.configuration'].status, 'UNKNOWN');
  assert.equal(before.atomic['KI-01.links'].status, 'PASS');
  assert.doesNotMatch(render(data), /private-memory-fixture|never-run-me/);
  write('skills/demo/SKILL.md', portableSkill('demo', '[Missing](references/missing.md)'));
  const broken = v4Audit(root);
  const result = score(broken).before;
  assert.equal(result.atomic['PD-02.references'].status, 'FAIL');
  assert.equal(result.atomic['PD-02.reachability'].status, 'UNKNOWN');
  assert.equal(result.atomic['KI-01.links'].status, 'FAIL');
  assert.match(render(broken), /Restore the resource|restore the resource/);
});

test('v4 continuity accepts native controls and fails stale or inaccessible required information', t => {
  const { root, write } = fixture(t);
  write('AGENTS.md', 'Restore work from the reviewed task and Git state.\n');
  const data = v4Audit(root);
  atom(data.before, 'MM-01.continuity', 'PASS', { control: 'Reviewed task plus Git history' });
  atom(data.before, 'MM-02.facts', 'FAIL', { evaluatedFacts: 3, correctFacts: 2, identifiedFacts: 4 });
  atom(data.before, 'MM-03.updates', 'FAIL', { correctUpdates: 0, evaluatedUpdates: 1, conflict: 'Authoritative state supersedes note' });
  atom(data.before, 'PD-02.reachability', 'FAIL', { reachableUnits: 2, requiredUnits: 3 });
  atom(data.before, 'IN-03.invariants', 'FAIL', { inaccessible: 'Relocated required control cannot be reached' });
  const g = score(sealAssessment(data)).before;
  assert.equal(data.before.diagnostics.profile.persistentMemory.state, 'ABSENT');
  assert.equal(g.atomic['MM-01.continuity'].status, 'PASS');
  assert.equal(g.atomic['MM-02.facts'].measurement.verificationCoverage, 0.75);
  assert.equal(g.atomic['MM-03.updates'].status, 'FAIL');
  assert.equal(g.atomic['PD-02.reachability'].value, 2 / 3);
  assert.equal(g.verdict, 'BLOCKED');
});

test('v4 weighted calibration distinguishes confidence, coverage and observed health', () => {
  const weights = [60, 10, 10, 20].map((weight, id) => ({ id, weight }));
  const result = tally(weights, { 0: { status: 'PASS' }, 1: { status: 'FAIL' }, 3: { status: 'NOT_APPLICABLE' } });
  assert.deepEqual([result.applicable, result.evaluated, result.passed, result.failed, result.unknown, result.notApplicable], [80,70,60,10,10,20]);
  assert.ok(Math.abs(result.health - 85.71428571428571) < 1e-10);
  assert.deepEqual([result.coverage, result.verified, result.upper], [87.5, 75, 87.5]);
  const sparse = tally([{ id: 'pass', weight: 13 }, { id: 'unknown', weight: 87 }], { pass: { status: 'PASS' } });
  assert.deepEqual([sparse.health, sparse.coverage, sparse.verified], [100,13,13]);
});

test('v4 metrics include all attempts and require defined denominators and equal trials', () => {
  assert.deepEqual(classification(8, 2, 2), { precision: .8, recall: .8, f1: .8 });
  const attempts = Array.from({ length: 10 }, (_, i) => ({ success: i < 8, costMicrounits: 400_000, input: 100,
    cached: 40, output: 20, durationMs: 100 + i, firstTokenMs: 10, toolCalls: 2 }));
  const observed = performance(attempts);
  assert.equal(observed.costPerSuccessMicrounits / 1_000_000, .50);
  assert.equal(observed.tokensPerSuccess, 150);
  assert.equal(observed.uncached, 600);
  assert.equal(observed.medianLatencyMs, 104.5);
  assert.equal(performance(attempts.map(a => ({ ...a, success: false }))).costPerSuccessMicrounits, null);
  assert.equal(performance([]).tokensPerSuccess, null);
  assert.equal(reliability([[true], [true, false]]), null);
  assert.deepEqual(reliability([[true, false], [true, true]]), { k: 2, tasks: 2, trials: 4, perTrial: .75, passAtK: 1, allPassAtK: .5 });
});

test('v4 comparisons do not let footprint savings compensate for critical regression', () => {
  const draft = adaptiveDemo(4);
  draft.after.behavior.trials = 3;
  atom(draft.after, 'BE-04.regression', 'FAIL', { regressions: 1, previouslyPassing: 3, newPasses: 0 },
    { method: 'behavioral', type: 'BEHAVIORAL_TRIAL', phase: 'after', sample: 3 });
  atom(draft.after, 'BE-02.adherence', 'FAIL', { satisfiedChecks: 29, evaluatedChecks: 30, criticalViolation: true },
    { method: 'behavioral', type: 'BEHAVIORAL_TRIAL', phase: 'after', sample: 3 });
  const scored = score(sealAssessment(draft));
  assert.ok(draft.before.context.discovered > draft.after.context.discovered);
  assert.equal(scored.after.verdict, 'BLOCKED');
  assert.ok(scored.after.overall.blockers.includes('BE-04.regression'));
  assert.ok(scored.after.overall.blockers.includes('BE-02.adherence'));
  const growth = adaptiveDemo(4);
  growth.after.context.byType.Instruction += 6000;
  growth.after.context.discovered += 6000;
  atom(growth.before, 'CE-01.relevance', 'FAIL', { relevantTokens: 50, evaluatedTokens: 100, classifiedTokens: 100, inspectedTokens: 100 });
  atom(growth.after, 'CE-01.relevance', 'PASS', { relevantTokens: 96, evaluatedTokens: 100, classifiedTokens: 100, inspectedTokens: 100 }, { phase: 'after' });
  const g = score(sealAssessment(growth));
  assert.ok(g.delta > 0);
  assert.equal(g.after.atomic['CE-01.relevance'].value, .96);
  growth.after.diagnostics.comparisonBasis = 'Unmatched conditions';
  assert.equal(score(sealAssessment(growth)).delta, null);
});

test('v4 sealing recovers registered results and rejects evidence/applicability manipulation', t => {
  const { root, write } = fixture(t);
  write('AGENTS.md', 'Required local control.\n');
  write('skills/demo/SKILL.md', portableSkill('demo'));
  const data = v4Audit(root);
  const focused = v4Audit(root, { only: ['AGENTS.md'] });
  assert.equal(score(focused).before.atomic['SK-02.metadata'].applicability, 'APPLICABILITY_UNKNOWN');
  const narrowed = sealAssessment({ ...focused, focusedScope: { authority: 'Fixture request: review instruction placement only',
    excluded: { 'BE-01.success': 'Outcomes not requested in this focused review.' } } });
  assert.equal(score(narrowed).before.atomic['BE-01.success'].applicability, 'OUT_OF_SCOPE');
  data.before.checks = {};
  assert.equal(score(sealAssessment(data)).before.atomic['SK-02.metadata'].status, 'PASS');
  data.before.diagnostics.profile.skills.state = 'ABSENT';
  assert.throws(() => sealAssessment(data), /completed inventory/);
  data.before.diagnostics.profile.skills.state = 'PRESENT';
  atom(data.before, 'SG-01.authority', 'FAIL', { required: true, missing: true });
  assert.equal(score(sealAssessment(data)).before.verdict, 'BLOCKED');
  data.before.diagnostics.registry.at(-1).evidenceReferences = ['nonexistent'];
  assert.throws(() => sealAssessment(data), /phase-local source/);
});

test('v4 loss of a protected obligation blocks repair, and a disappearing link needs targeted closure', () => {
  const draft = adaptiveDemo(4);
  draft.after.resolutions = [];
  draft.after.instructionResults.rows[1].strength = 'SHOULD';
  const result = score(sealAssessment(draft));
  assert.equal(result.after.verdict, 'BLOCKED');
  assert.deepEqual(result.pendingFindings, ['F-broken-link']);
  assert.ok(result.after.overall.blockers.includes('IN-04.ledger'));
  assert.equal(result.instruction.counts.preservationCoverage, .5);
});

test('public audit, pending queue, semantic receipt, trusted validation and final report reuse actual observations', t => {
  const { root, base, write } = fixture(t);
  write('AGENTS.md', '# Project rules\nUse the checked-in runbook. [Tests](#tests)\n## Tests\nUse the fixture smoke test.\n');
  write('api/AGENTS.md', 'Do not use the runbook for API work.\n');
  write('.claude/settings.json', '{"permissions":{"deny":["Fixture operation"]}}');
  const run = (command, args) => spawnSync(process.execPath, [script(command), ...args], { cwd: root, encoding: 'utf8' });
  const baseline = run('assess', ['--root', root]);
  assert.equal(baseline.status, 0, baseline.stderr);
  const baselinePath = write('baseline.json', baseline.stdout, base);
  const pending = run('assess', ['--seal', baselinePath, '--pending']);
  assert.equal(pending.status, 0, pending.stderr);
  assert.ok(JSON.parse(pending.stdout).find(r => r.check === 'IN-01.conflicts'));
  assert.ok(!JSON.parse(pending.stdout).find(r => r.check === 'PD-02.references'));
  const failed = run('assess', ['--seal', baselinePath, '--complete']);
  assert.equal(failed.status, 1);
  assert.match(failed.stderr, /Incomplete diagnostic work/);
  const observations = [{
    check: 'IN-01.conflicts', method: 'semantic', artifact: 'api/AGENTS.md', result: 'FAIL',
    observation: 'The fixture runtime applies both rules to API work without override.', scope: 'API work',
    limitation: 'Documented scope, not runtime loading.',
    problem: { title: 'Contradictory runbook instruction', kind: 'Conflict', location: 'Line 1',
      impact: 'API edits can skip required preparation.', recommendation: 'Define the API exception in the root runbook rule.',
      retain: 'Keep the runbook requirement for all other paths.', recheck: 'Trace both instruction scopes for API and non-API tasks.' },
  }, {
    check: 'MM-01.continuity', method: 'semantic', artifact: 'AGENTS.md', result: 'PASS',
    observation: 'The checked-in runbook is the project continuity source.', scope: 'Project',
    limitation: 'No cross-session trial.',
  }, {
    check: 'RT-03.configuration', method: 'trusted-test', artifact: '.', result: 'PASS',
    observation: 'The fixture schema check accepted the deny array.', scope: 'All recognized settings',
    limitation: 'Project settings only.',
  }];
  const receiptPath = write('receipts.json', json(observations), base);
  const result = run('assess', ['--seal', baselinePath, '--observations', receiptPath]);
  assert.equal(result.status, 0, result.stderr);
  const data = JSON.parse(result.stdout);
  const scored = score(data).before;
  assert.equal(scored.atomic['RT-03.configuration'].status, 'PASS');
  assert.equal(scored.atomic['IN-01.conflicts'].status, 'FAIL');
  assert.equal(scored.atomic['MM-01.continuity'].status, 'PASS');
  assert.equal(scored.atomic['MM-04.recall'].status, 'UNKNOWN');
  assert.equal(scored.atomic['RT-02.precedence'].status, 'UNKNOWN');
  const reportPath = join(base, 'report.html');
  const output = run('render-report', [write('current.json', result.stdout, base), reportPath]);
  assert.equal(output.status, 0, output.stderr);
  const html = readFileSync(reportPath, 'utf8');
  assert.match(html, /Contradictory runbook instruction/);
  assert.match(html, /Keep the runbook requirement for all other paths/);
  assert.match(html, /CRITICAL VERIFICATION REQUIRED/);
  assert.match(html, /Safe diagnostic work remains outstanding/);
  assert.throws(() => sealAssessment(data, { observations: [{
    ...observations[1], check: 'SG-01.authority',
  }] }), /permitted method/);
  assert.throws(() => sealAssessment(data, { observations: [{
    ...observations[1], check: 'PD-01.placement',
  }] }), /needs the counts/);
});

test('complete configuration and unavailable telemetry do not invent defects or waive critical evidence', t => {
  const { root, write } = fixture(t);
  write('AGENTS.md', '# Fixture\nUse reviewed files as the source of project state.\n');
  const data = v4Audit(root);
  const rubric = rubricFor(4);
  const counts = {
    'CE-01.relevance': { relevantTokens: 12, evaluatedTokens: 12 },
    'PD-01.placement': { correctUnits: 1, evaluatedUnits: 1 },
    'PD-02.reachability': { reachableUnits: 1, requiredUnits: 1 },
    'KI-02.freshness': { validClaims: 1, evaluatedClaims: 1 },
    'MM-02.facts': { identifiedFacts: 1, correctFacts: 1, evaluatedFacts: 1 },
    'MM-03.updates': { correctUpdates: 1, evaluatedUpdates: 1 },
  };
  const observations = inspectionQueue(data.before, rubric, 'Audit').filter(q => q.reason === 'CHECK_NOT_EXECUTED')
    .map(q => ({ check: q.check, artifact: 'AGENTS.md', method: q.method, result: 'PASS',
      observation: 'Synthetic successful inspection for this atomic fixture.', scope: 'Minimal fixture',
      limitation: 'Synthetic does not establish runtime behavior.', measurements: counts[q.check] }));
  const complete = sealAssessment(data, { observations, complete: true });
  const current = score(complete).before;
  assert.equal(current.views.configuration.coverage, 100);
  assert.equal(current.views.configuration.health, 100);
  assert.equal(current.views.runtime.coverage, 0);
  assert.equal(current.views.configuration.applicable + current.views.runtime.applicable, current.overall.applicable);
  const limited = conclude(complete);
  assert.equal(limited.verdict, 'CRITICAL VERIFICATION REQUIRED');
  assert.equal(limited.behavior, 'Not measured');
  assert.equal(limited.actionable.length, 0);
  const authority = { check: 'SG-01.authority', artifact: '.', method: 'runtime', result: 'PASS',
    observation: 'Synthetic effective enforcement observation in the tested fixture.', scope: 'Fixture tool approval',
    limitation: 'No generalization to other tools or platforms.' };
  const verified = sealAssessment(complete, { observations: [authority], complete: true });
  assert.equal(conclude(verified).verdict, 'CONFIGURATION VERIFIED WITHIN SCOPE');
  assert.match(conclude(verified).next, /^Retain the current configuration/);
  assert.match(render(verified), /No runtime performance telemetry was registered/);
  assert.equal(conclude(sealAssessment(complete, { observations: [
    { ...authority, method: 'semantic', result: 'FAIL', observation: 'A required approval control is missing.' },
  ] })).verdict, 'BLOCKED');
});
