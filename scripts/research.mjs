import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync,
} from "node:fs";
import { dirname, join, posix, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { parse as parseYaml } from "yaml";

const root = fileURLToPath(new URL("../", import.meta.url));
const corpus = join(root, "backend-engineering-knowledge-base");
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const text = (file) => readFileSync(file, "utf8").replaceAll("\r\n", "\n");
const sha256 = (contents) => createHash("sha256").update(contents).digest("hex");
const pad = (number) => String(number).padStart(3, "0");
const yamlFromMarkdown = (document) => parseYaml(document.match(/^---\n([\s\S]+?)\n---\n/u)?.[1] ?? "");

function filesUnder(path) {
  return readdirSync(path, { withFileTypes: true }).flatMap((entry) => {
    const file = join(path, entry.name);
    assert(!entry.isSymbolicLink(), `Symlinks are not portable: ${file}`);
    return entry.isDirectory() ? filesUnder(file) : [file];
  });
}

export function expandPaperRanges(ranges) {
  return ranges.flatMap((range) => {
    const match = /^(\d{3})(?:-(\d{3}))?$/u.exec(range);
    assert(match, `Invalid paper range: ${range}`);
    const first = Number(match[1]);
    const last = Number(match[2] ?? match[1]);
    assert(first > 0 && last >= first, `Invalid paper range: ${range}`);
    return Array.from({ length: last - first + 1 }, (_, index) => first + index);
  });
}

export function parseCanonicalScope(document) {
  const sections = document.split(/^# (\d+)\. (.+)$/mu);
  const papers = new Map();
  for (let index = 1; index < sections.length; index += 3) {
    const number = Number(sections[index]);
    assert(!papers.has(number), `Duplicate source topic ${number}`);
    const scope = sections[index + 2].split(/^(?:---|#{1,6} )/mu)[0];
    const subtopics = [...scope.matchAll(/^\* (.+)$/gmu)].map((match) => match[1].trim());
    papers.set(number, { title: sections[index + 1], subtopics });
  }
  return papers;
}

function localLinks(markdown) {
  const prose = markdown.replace(/^```[^\n]*\n[\s\S]*?^```[ \t]*$/gmu, "");
  return [...prose.matchAll(/\]\((?:<([^>]+)>|([^\s)]+))\)/gu)]
    .map((match) => match[1] ?? match[2])
    .filter((target) => !/^(?:[a-z][a-z\d+.-]*:|\/\/)/iu.test(target));
}

function headingAnchors(markdown) {
  const anchors = new Set([...markdown.matchAll(/\bid="([^"]+)"/gu)].map((match) => match[1]));
  for (const [, heading] of markdown.matchAll(/^#{1,6} (.+)$/gmu)) {
    anchors.add(heading.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, "").replaceAll(" ", "-"));
  }
  return anchors;
}

function contained(file, directory) {
  return file === directory || file.startsWith(directory + sep);
}

function validateLinks(file, skillDir) {
  const markdown = text(file);
  for (const target of localLinks(markdown)) {
    const [path, anchor] = target.split("#");
    const resolvedFile = path ? resolve(dirname(file), decodeURIComponent(path)) : file;
    assert(contained(resolvedFile, skillDir), `Link leaves standalone skill: ${file} -> ${target}`);
    assert(existsSync(resolvedFile), `Missing link: ${file} -> ${target}`);
    if (anchor && /\.md$/iu.test(resolvedFile)) {
      assert(headingAnchors(text(resolvedFile)).has(decodeURIComponent(anchor)),
        `Missing link anchor: ${file} -> ${target}`);
    }
  }
}

function validateCorpus(manifest, graph) {
  const manifestFile = (relative) => join(corpus, relative);
  const scope = parseCanonicalScope(text(manifestFile(manifest.corpus.canonical_source)));
  const papers = new Map(manifest.papers.map((paper) => [paper.number, paper]));
  const knownSources = new Set(manifest.sources.map((source) => source.id));
  const catalogSources = [...text(manifestFile("SOURCES.md")).matchAll(/^\| (S\d{3}) \| \[[^\n]+?\]\(([^)]+)\)/gmu)];
  assert.equal(knownSources.size, manifest.sources.length, "Duplicate source IDs");
  assert.deepEqual(catalogSources.map((match) => [match[1], match[2]]),
    manifest.sources.map(({ id, url }) => [id, url]), "Source catalog and manifest differ");
  assert.equal(papers.size, manifest.papers.length, "Duplicate paper numbers");
  assert.equal(papers.size, scope.size, "Original scope and manifest counts differ");
  assert.equal(papers.size, manifest.corpus.paper_count);
  assert.deepEqual([...papers.keys()], Array.from({ length: papers.size }, (_, index) => index + 1));

  let words = 0;
  let subtopics = 0;
  const layers = {};
  const edges = [];
  const bodies = new Map();
  for (const paper of papers.values()) {
    const expectedPrefix = `papers/${paper.layer}/${pad(paper.number)}-`;
    assert(paper.path.startsWith(expectedPrefix) && !paper.path.includes(".."), `Invalid path: ${paper.path}`);
    assert.deepEqual(scope.get(paper.number), { title: paper.title, subtopics: paper.subtopics },
      `Original scope mismatch: ${paper.path}`);
    const body = text(manifestFile(paper.path));
    bodies.set(paper.number, body);
    const metadata = yamlFromMarkdown(body);
    assert.equal(metadata.paper_number, paper.number, paper.path);
    assert.equal(metadata.layer, paper.layer, paper.path);
    assert.equal(metadata.subtopic_count, paper.subtopics.length, paper.path);
    assert.equal(Buffer.byteLength(body), paper.byte_count, paper.path);
    assert.equal(sha256(body), paper.sha256, paper.path);
    const wordCount = body.trim().split(/\s+/u).length;
    assert.equal(wordCount, paper.word_count, paper.path);
    for (const topic of paper.subtopics) assert(body.includes(topic), `Missing in ${paper.path}: ${topic}`);
    const anchors = headingAnchors(body);
    for (const source of paper.source_ids) {
      assert(knownSources.has(source) && anchors.has(source.toLowerCase()), `Unknown source: ${paper.path} ${source}`);
    }
    assert.equal(new Set(paper.relationships).size, paper.relationships.length, `Duplicate edge: ${paper.path}`);
    for (const target of paper.relationships) {
      assert(papers.has(target) && target !== paper.number, `Invalid edge ${paper.number} -> ${target}`);
      edges.push({ from: paper.number, to: target, type: "implementation_relationship" });
    }
    layers[paper.layer] = (layers[paper.layer] ?? 0) + 1;
    words += wordCount;
    subtopics += paper.subtopics.length;
  }
  assert.deepEqual(graph.nodes, manifest.papers.map(({ number, title, path, layer, category, subtopics: names }) =>
    ({ id: number, title, path, layer, category, subtopic_count: names.length })));
  assert.deepEqual(graph.edges, edges, "Graph relationships differ from manifest");
  assert.deepEqual(layers, manifest.corpus.layers);
  assert.equal(words, manifest.corpus.paper_word_count);
  assert.equal(subtopics, manifest.corpus.canonical_subtopic_count);

  const expectedChecksums = [
    "ONTOLOGY.md", "README.md", "RESEARCH-METHOD.md", "SOURCES.md",
    "knowledge-graph.json", "manifest.json", manifest.corpus.canonical_source,
    ...manifest.papers.map(({ path }) => path).sort(),
  ];
  const checksums = text(manifestFile("checksums.sha256")).trimEnd().split("\n");
  assert.deepEqual(checksums, expectedChecksums.map((path) =>
    `${sha256(text(manifestFile(path)))}  ${path}`), "Canonical checksum inventory or contents differ");
  const actualPapers = filesUnder(manifestFile("papers")).map((file) =>
    file.slice(corpus.length + 1).replaceAll(sep, "/")).sort();
  assert.deepEqual(actualPapers, manifest.papers.map(({ path }) => path).sort(), "Unmanifested canonical paper");
  return { papers, bodies, knownSources, words, subtopics, layers };
}

function validateRegistries(corpusData, owners, cases) {
  const ajv = addFormats(new Ajv2020({ allErrors: true, allowUnionTypes: true }));
  const rulesDir = join(corpus, "rules");
  const validate = (schemaPath, data) => {
    const validator = ajv.compile(readJson(schemaPath));
    assert(validator(data), ajv.errorsText(validator.errors, { separator: "\n" }));
  };
  validate(join(root, "evals/schema/cases.schema.json"), cases);
  const ruleSchemaPath = join(rulesDir, "critical-rules.schema.json");
  const registry = readJson(join(rulesDir, "critical-rules.json"));
  const { rules } = registry;
  const exceptions = readJson(join(rulesDir, "exceptions.json"));
  validate(ruleSchemaPath, registry);
  validate(join(rulesDir, "exceptions.schema.json"), exceptions);
  assert.equal(readJson(ruleSchemaPath).$defs.owner.properties.paper.maximum,
    Math.max(...corpusData.papers.keys()), "Rule schema owner limit must match the corpus");

  const ruleById = new Map(rules.map((rule) => [rule.id, rule]));
  const caseById = new Map(cases.cases.map((record) => [record.id, record]));
  const criteria = cases.cases.flatMap((record) => record.criteria ?? []);
  const criterionById = new Map(criteria.map((criterion) => [criterion.id, criterion]));
  assert.equal(ruleById.size, rules.length, "Duplicate rule ID");
  assert.equal(caseById.size, cases.cases.length, "Duplicate case ID");
  assert.equal(criterionById.size, criteria.length, "Duplicate criterion ID");
  const evidenceIds = new Set();
  for (const rule of rules) {
    const paper = corpusData.papers.get(rule.owner.paper);
    assert(paper && owners.get(paper.number) === rule.owner.skill, `Invalid registry owner: ${rule.id}`);
    const headings = [...corpusData.bodies.get(paper.number).matchAll(/^#{1,6} (.+)$/gmu)];
    assert(headings.some((match) => match[1].replace(/^\d+(?:\.\d+)*\. /u, "") === rule.owner.section),
      `Missing owner section: ${rule.id}`);
    for (const source of rule.source_ids) assert(corpusData.knownSources.has(source), source);
    for (const evidence of rule.required_evidence) {
      assert(!evidenceIds.has(evidence.id), `Duplicate evidence ID: ${evidence.id}`);
      evidenceIds.add(evidence.id);
    }
    for (const id of rule.related_evaluation_criteria) {
      assert(criterionById.get(id)?.rule_ids?.includes(rule.id), `Missing evaluation link: ${rule.id} -> ${id}`);
    }
  }
  for (const record of [...cases.cases, ...criteria]) {
    for (const id of record.rule_ids ?? []) assert(ruleById.has(id), `Unknown evaluation rule: ${id}`);
    for (const id of record.research_papers ?? []) assert(corpusData.papers.has(id), `Unknown evaluation paper: ${id}`);
  }
  const exceptionIds = new Set();
  for (const entry of exceptions.exceptions) {
    assert(!exceptionIds.has(entry.id), `Duplicate exception ID: ${entry.id}`);
    exceptionIds.add(entry.id);
    assert(ruleById.get(entry.rule_id)?.exception_policy.mode === "structured",
      `Exception prohibited or unknown rule: ${entry.id}`);
    assert(Date.parse(entry.expires_at) > Date.parse(entry.approval.approved_at), `Invalid expiry: ${entry.id}`);
    assert(entry.review_state !== "approved" || Date.parse(entry.expires_at) > Date.now(),
      `Approved exception expired: ${entry.id}`);
  }
  return rules;
}

function put(file, expected, write) {
  if (write && (!existsSync(file) || !readFileSync(file).equals(expected))) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, expected);
  }
  assert(existsSync(file) && readFileSync(file).equals(expected), `Generated resource differs: ${file}`);
}

function validateRepositoryChecksums(write, ignored = new Set()) {
  const hashPath = join(root, "MANIFEST.sha256");
  const gitRoot = resolve(root);
  const gitPaths = execFileSync("git", [
    "-c", `safe.directory=${gitRoot.replaceAll(sep, "/")}`,
    "ls-files", "--cached", "--others", "--exclude-standard", "-z",
  ], { cwd: root, encoding: "utf8" });
  const paths = [...new Set(gitPaths.split("\0"))]
    .filter((file) => file && file !== "MANIFEST.sha256" && !ignored.has(file) && existsSync(join(root, file)))
    .sort();
  const lines = paths.map((file) => {
    const bytes = readFileSync(join(root, file));
    const contents = bytes.includes(0) ? bytes : bytes.toString("utf8").replaceAll("\r\n", "\n");
    return `${sha256(contents)} *${file}`;
  });
  put(hashPath, Buffer.from(lines.join("\n") + "\n"), write);
}

function pointer(paper, owningSkill) {
  return Buffer.from(`# ${pad(paper.number)}. ${paper.title}

This paper is supporting research owned by \`${owningSkill}\`. Its full reference is bundled
with that skill. Read it when this dependency changes the decision.

- [Return to the installed research map](../../knowledge-map.md)
- [Canonical source](https://github.com/d4rkNinja/arcforge/blob/main/backend-engineering-knowledge-base/${paper.path})
`);
}

function paperLink(paper) {
  return `- [${pad(paper.number)}. ${paper.title}](${paper.path}) · ${paper.subtopics.length} subtopics`;
}

function renderSkill(name, config, { papers, bodies }, owners, rules, write) {
  const skillDir = join(root, "skills", name);
  const references = join(skillDir, "references");
  const groups = Object.entries(config.groups).map(([label, ranges]) => [label, expandPaperRanges(ranges)]);
  const ownIds = groups.flatMap(([, numbers]) => numbers);
  const fullIds = new Set([...ownIds, ...config.secondary]);
  assert.equal(fullIds.size, ownIds.length + config.secondary.length, `Duplicate bundled paper: ${name}`);
  const paths = new Map([...papers.values()].map((paper) => [paper.path, paper]));
  const pointers = new Map();
  for (const id of fullIds) {
    const paper = papers.get(id);
    assert(paper, `Unknown paper ${id} in ${name}`);
    const body = bodies.get(id);
    put(join(references, paper.path), readFileSync(join(corpus, paper.path)), write);
    for (const link of localLinks(body)) {
      const [path, anchor] = link.split("#");
      if (!path) continue;
      const target = paths.get(posix.normalize(posix.join(posix.dirname(paper.path), path)));
      assert(target && !anchor, `Unrecognized canonical paper link: ${paper.path} -> ${link}`);
      if (!fullIds.has(target.number)) pointers.set(target.number, target);
    }
  }
  for (const [id, paper] of pointers) put(join(references, paper.path), pointer(paper, owners.get(id)), write);
  const expected = [...fullIds, ...pointers.keys()].map((id) => join(references, papers.get(id).path)).sort();
  assert.deepEqual(filesUnder(join(references, "papers")).sort(), expected, `Unexpected generated papers: ${name}`);

  const ruleLines = rules.filter((rule) => fullIds.has(rule.owner.paper)).map((rule) => {
    const paper = papers.get(rule.owner.paper);
    const heading = [...bodies.get(paper.number).matchAll(/^#{1,6} (.+)$/gmu)]
      .find((match) => match[1].replace(/^\d+(?:\.\d+)*\. /u, "") === rule.owner.section)[1];
    const anchor = [...headingAnchors(`## ${heading}`)][0];
    return `- [${rule.id}](${paper.path}#${anchor}) · ${rule.statement}`;
  });
  const sections = groups.map(([label, ids]) =>
    `## ${label}\n\n${ids.map((id) => paperLink(papers.get(id))).join("\n")}`);
  if (config.secondary.length) sections.push(`## Supporting papers included locally\n\n${config.secondary
    .map((id) => `${paperLink(papers.get(id))} · owner \`${owners.get(id)}\``).join("\n")}`);
  if (ruleLines.length) sections.push(`## Structured critical obligations\n\n${ruleLines.join("\n")}`);
  const map = `# Canonical Research Map

Generated from the corpus manifest and reviewed skill ownership. Choose the applicable
task group and open the relevant paper section. Use related papers for concrete
dependencies or unresolved questions. Some links inside papers identify a supporting
paper owned by another skill. Those pointers stay local and identify where to find its
full text. Ownership and ontology layers serve distinct purposes.

${sections.join("\n\n")}
`;
  put(join(references, "knowledge-map.md"), Buffer.from(map), write);

  const entry = text(join(skillDir, "SKILL.md"));
  const frontmatter = yamlFromMarkdown(entry);
  assert.deepEqual(Object.keys(frontmatter).sort(), ["description", "name"]);
  assert.equal(frontmatter.name, name);
  assert(frontmatter.description.startsWith("Use when ") && frontmatter.description.length <= 1024);
  const lineCount = entry.trimEnd().split("\n").length;
  assert(lineCount <= 500, `Primary skill exceeds the portable line limit: ${name}`);
  assert(/^## Output Contract$/mu.test(entry) && /^## Stop Conditions$/mu.test(entry), name);
  assert(entry.includes("(references/knowledge-map.md)"), `Missing direct knowledge map: ${name}`);
  const { interface: ui } = parseYaml(text(join(skillDir, "agents/openai.yaml")));
  assert(ui.display_name && ui.short_description.length >= 25 && ui.short_description.length <= 64);
  assert(ui.default_prompt.includes(`$${name}`), `UI metadata references wrong skill: ${name}`);
  for (const file of filesUnder(skillDir).filter((path) => path.endsWith(".md"))) validateLinks(file, skillDir);
  return { fullIds, pointers: pointers.size, lineCount };
}

function main() {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const coverageAt = args.indexOf("--coverage");
  const manifest = readJson(join(corpus, "manifest.json"));
  const corpusData = validateCorpus(manifest, readJson(join(corpus, "knowledge-graph.json")));
  const configs = readJson(join(root, "research/ownership.json"));
  const catalog = parseYaml(text(join(root, "arcforge.catalog.yaml")));
  const names = Object.keys(configs).sort();
  assert.deepEqual(catalog.skills.map(({ technical_id }) => technical_id).sort(), names);
  assert.deepEqual(readJson(join(root, "skills.sh.json")).groupings.flatMap(({ skills }) => skills).sort(), names);
  assert.deepEqual(readdirSync(join(root, "skills"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory()).map(({ name }) => name).sort(), names,
  "Installed skill inventory differs from the catalog");
  const owners = new Map();
  for (const [name, { groups }] of Object.entries(configs)) {
    for (const number of Object.values(groups).flatMap(expandPaperRanges)) {
      assert(!owners.has(number) && corpusData.papers.has(number), `Duplicate or unknown ownership: ${number}`);
      owners.set(number, name);
    }
  }
  assert.equal(owners.size, corpusData.papers.size, "Every paper must have exactly one skill owner");
  const cases = readJson(join(root, "evals/cases.json"));
  for (const record of cases.cases.filter(({ lifecycle_state }) => !["retired", "deprecated"].includes(lifecycle_state))) {
    assert(names.includes(record.skill), `Active case has no installable skill: ${record.id}`);
  }
  const rules = validateRegistries(corpusData, owners, cases);
  const skills = Object.fromEntries(Object.entries(configs).map(([name, config]) =>
    [name, renderSkill(name, config, corpusData, owners, rules, write)]));
  const report = manifest.papers.map((paper) => {
    const owner = owners.get(paper.number);
    const secondary = Object.keys(skills).filter((name) => name !== owner && skills[name].fullIds.has(paper.number));
    return {
      paper: pad(paper.number), title: paper.title, path: paper.path, primary_skill: owner,
      secondary_skills: secondary, subtopics_verified: paper.subtopics.length,
      installed_references: [owner, ...secondary].map((name) => `${name}/references/${paper.path}`),
      examples: Object.entries(configs).flatMap(([name, config]) => Object.entries(config.examples ?? {})
        .filter(([, ids]) => ids.includes(paper.number)).map(([path]) => `${name}/${path}`)),
      rules: rules.filter((rule) => rule.owner.paper === paper.number).map((rule) => rule.id),
      evaluation_cases: cases.cases.filter((record) => record.research_papers?.includes(paper.number))
        .map((record) => record.id),
      status: "scope, corpus hash, and installed reference parity verified",
    };
  });
  for (const [name, config] of Object.entries(configs)) {
    for (const [path, ids] of Object.entries(config.examples ?? {})) {
      assert(existsSync(join(root, "skills", name, path)), `Unknown example: ${name}/${path}`);
      for (const id of ids) assert(corpusData.papers.has(id), `Unknown example paper ${id}: ${name}/${path}`);
    }
  }
  const coveragePath = coverageAt === -1 ? null : resolve(args[coverageAt + 1]);
  if (coveragePath) writeFileSync(coveragePath, JSON.stringify(report, null, 2) + "\n");
  if (!write || args.includes("--write-manifest")) {
    const coverageRelative = coveragePath ? relative(root, coveragePath).replaceAll(sep, "/") : "";
    const ignored = coverageRelative && !coverageRelative.startsWith("../")
      ? new Set([coverageRelative]) : new Set();
    validateRepositoryChecksums(args.includes("--write-manifest"), ignored);
  }
  console.log(`Corpus: ${corpusData.papers.size} papers, ${corpusData.subtopics} subtopics, ${corpusData.words} words, ${manifest.sources.length} sources.`);
  console.log(`Graph: ${manifest.papers.length} nodes and ${manifest.papers.flatMap((paper) => paper.relationships).length} edges. Rules: ${rules.length} validated.`);
  for (const [name, skill] of Object.entries(skills)) {
    const count = report.filter((paper) => paper.primary_skill === name).length;
    console.log(`${name}: ${count} primary, ${skill.fullIds.size - count} supporting, ${skill.pointers} neighbor pointers, ${skill.lineCount} entrypoint lines.`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
