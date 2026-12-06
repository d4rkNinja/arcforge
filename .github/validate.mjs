import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
const read = file => readFileSync(file, 'utf8');
const json = file => JSON.parse(read(file));
const hash = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const tracked = execFileSync('git', ['-c', `safe.directory=${root.replaceAll('\\', '/').replace(/\/$/, '')}`, 'ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean).sort();
const paths = new Set(tracked);
for (const file of tracked) assert(lstatSync(file).isFile(), `Not a regular tracked file: ${file}`);
const manifest = tracked.filter(file => file !== 'MANIFEST.sha256').map(file => `${hash(file)} *${file}`).join('\n') + '\n';
if (process.argv.includes('--write-manifest')) writeFileSync('MANIFEST.sha256', manifest);
assert.equal(read('MANIFEST.sha256') === manifest, true,
  'Repository manifest differs from tracked files or content; review the diff and refresh the manifest.');

const kb = 'backend-engineering-knowledge-base';
const corpus = json(`${kb}/manifest.json`);
const graph = json(`${kb}/knowledge-graph.json`);
const papers = new Map(corpus.papers.map(p => [p.number, p]));
const sources = new Set(corpus.sources.map(s => s.id));
assert.equal(papers.size, corpus.papers.length);
assert.equal(papers.size, corpus.corpus.paper_count);
assert.equal(sources.size, corpus.sources.length);
assert.equal(corpus.papers.reduce((n, p) => n + p.word_count, 0), corpus.corpus.paper_word_count);
assert.equal(graph.nodes.reduce((n, p) => n + p.subtopic_count, 0), corpus.corpus.canonical_subtopic_count);
assert.deepEqual(graph.nodes.map(n => n.id).sort((a, b) => a - b), [...papers.keys()].sort((a, b) => a - b));
for (const node of graph.nodes) assert.equal(node.path, papers.get(node.id).path, `Graph paper ${node.id}`);
for (const { from, to } of graph.edges) assert(papers.has(from) && papers.has(to), `Invalid graph edge ${from} → ${to}`);
const canonicalChecksums = new Set();
for (const line of read(`${kb}/checksums.sha256`).trimEnd().split('\n')) {
  const [, digest, file] = /^([a-f0-9]{64}) [ *](.+)$/.exec(line) ?? [];
  assert(file && paths.has(`${kb}/${file}`) && !canonicalChecksums.has(file), `Unexpected corpus checksum entry: ${line}`);
  assert.equal(hash(`${kb}/${file}`), digest, `Corpus checksum: ${file}`);
  canonicalChecksums.add(file);
}
const paperPaths = new Set(corpus.papers.map(p => p.path));
assert.deepEqual([...paperPaths].sort(), tracked.filter(f => f.startsWith(`${kb}/papers/`)).map(f => f.slice(kb.length + 1)));
for (const file of paperPaths) assert(canonicalChecksums.has(file), `No corpus checksum for ${file}`);

const dirs = readdirSync('skills', { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();
assert.equal(dirs.length, 7);
const catalog = read('arcforge.catalog.yaml');
for (const [, file] of catalog.matchAll(/^research_\w+: (.+)$/gm)) assert(paths.has(file), `Missing catalog resource: ${file}`);
assert.deepEqual([...catalog.matchAll(/^  - technical_id: ([\w-]+)$/gm)].map(m => m[1]).sort(), dirs);
assert.deepEqual(json('skills.sh.json').groupings.flatMap(g => g.skills).sort(), dirs);
const anchors = file => new Set([...read(file).matchAll(/^#{1,6} (.+)$|\bid="([^"]+)"/gm)]
  .map(([, title, id]) => id ?? title.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-')));
const anchorCache = new Map();
function validateLinks(file, scope) {
  const prose = read(file).replace(/^```[^\n]*\n[\s\S]*?^```[ \t]*$/gm, '');
  for (const [, bracket, bare] of prose.matchAll(/\]\((?:<([^>]+)>|([^\s)]+))\)/g)) {
    const target = bracket ?? bare;
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target)) continue;
    const [path, id] = target.split('#');
    const resolved = path ? posix.normalize(posix.join(posix.dirname(file), decodeURIComponent(path))) : file;
    assert(resolved.startsWith(`${scope}/`) && (paths.has(resolved) || tracked.some(p => p.startsWith(`${resolved}/`))),
      `Missing or nonportable link: ${file} → ${target}`);
    if (id && resolved.endsWith('.md')) {
      if (!anchorCache.has(resolved)) anchorCache.set(resolved, anchors(resolved));
      assert(anchorCache.get(resolved).has(decodeURIComponent(id)), `Missing anchor: ${file} → ${target}`);
    }
  }
}
const copies = new Set();
const pointers = [];
for (const skill of dirs) {
  const scope = `skills/${skill}`;
  const primary = read(`${scope}/SKILL.md`);
  const [, name, description] = /^---\nname: ([\w-]+)\ndescription: (.+)\n---\n/.exec(primary) ?? [];
  assert.equal(name, skill, `Skill frontmatter: ${skill}`);
  const activation = description?.startsWith('"') ? JSON.parse(description) : description;
  assert(activation?.startsWith('Use when ') && activation.length <= 1024, `Activation description: ${skill}`);
  assert(primary.split('\n').length <= 501, `Primary instruction limit: ${skill}`);
  for (const heading of ['Output Contract', 'Stop Conditions']) assert(primary.split('\n').includes(`## ${heading}`), `${skill}: ${heading}`);
  assert(paths.has(`${scope}/agents/openai.yaml`), `Missing optional distribution metadata: ${skill}`);
  for (const file of tracked.filter(f => f.startsWith(`${scope}/`))) {
    if (file.endsWith('.md')) validateLinks(file, scope);
    const canonical = file.replace(`${scope}/references/`, '');
    if (canonical.startsWith('papers/')) {
      assert(paperPaths.has(canonical), `Unknown portable paper: ${file}`);
      if (hash(file) === hash(`${kb}/${canonical}`)) copies.add(canonical);
      else {
        const pointer = read(file);
        const owner = /This paper is supporting research owned by `([\w-]+)`/.exec(pointer)?.[1];
        assert(owner && owner !== skill && dirs.includes(owner) && pointer.split('\n').length <= 9 &&
          pointer.includes(`https://github.com/d4rkNinja/arcforge/blob/main/${kb}/${canonical}`),
        `Invalid pointer or packaged paper drift: ${file}`);
        pointers.push([owner, canonical]);
      }
    }
  }
}
assert.equal(copies.size, papers.size, 'Every canonical paper must be packaged');
for (const [owner, paper] of pointers) {
  const file = `skills/${owner}/references/${paper}`;
  assert(paths.has(file) && hash(file) === hash(`${kb}/${paper}`), `Pointer owner lacks canonical paper: ${file}`);
}

const rules = json(`${kb}/rules/critical-rules.json`).rules;
const exceptions = json(`${kb}/rules/exceptions.json`);
const cases = json('evals/cases.json').cases;
const ruleIds = new Set(rules.map(r => r.id));
const criteria = cases.flatMap(c => c.criteria ?? []);
const byCriterion = new Map(criteria.map(c => [c.id, c]));
assert.equal(new Set(cases.map(c => c.id)).size, cases.length, 'Duplicate evaluation case');
assert.equal(ruleIds.size, rules.length, 'Duplicate critical rule');
assert.equal(byCriterion.size, criteria.length, 'Duplicate evaluation criterion');
for (const c of cases) {
  if (c.lifecycle_state !== 'retired') assert(dirs.includes(c.skill), `Unknown active skill: ${c.id}`);
  for (const id of [...(c.rule_ids ?? []), ...(c.criteria ?? []).flatMap(item => item.rule_ids ?? [])]) {
    assert(ruleIds.has(id), `Unknown rule: ${c.id} → ${id}`);
  }
  for (const id of c.paper_ids ?? []) assert(papers.has(id), `Unknown paper: ${c.id} → ${id}`);
}
for (const r of rules) {
  const paper = papers.get(r.owner.paper);
  assert(paper && dirs.includes(r.owner.skill), `Invalid owner: ${r.id}`);
  assert(paths.has(`skills/${r.owner.skill}/references/${paper.path}`), `Owner lacks paper: ${r.id}`);
  assert([...read(`${kb}/${paper.path}`).matchAll(/^#{1,6} (.+)$/gm)]
    .some(([, heading]) => heading.replace(/^\d+(?:\.\d+)*\. /, '') === r.owner.section), `Missing rule section: ${r.id}`);
  for (const source of r.source_ids) assert(sources.has(source), `Unknown rule source: ${r.id} → ${source}`);
  for (const id of r.related_evaluation_criteria) assert(byCriterion.get(id)?.rule_ids?.includes(r.id),
    `Missing evaluation backlink: ${r.id} → ${id}`);
}
for (const file of tracked.filter(f => f.endsWith('.schema.json'))) {
  const schema = json(file);
  assert(schema.$schema && (schema.type || schema.$ref || schema.properties), `Invalid schema root: ${file}`);
}
assert(exceptions.schema_version, 'Missing exception policy version');
console.log(`${tracked.length} tracked artifacts, ${dirs.length} skills, ${papers.size} papers, ${corpus.corpus.canonical_subtopic_count} subtopics, ${corpus.corpus.paper_word_count} words, ${sources.size} sources, ${graph.edges.length} relationships, ${rules.length} critical rules.`);
