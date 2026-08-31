import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { spawnSync } from "node:child_process";

import { inspectEvaluationIntegrity } from "./lib/evaluation-integrity.mjs";
import { inspectCatalogContracts } from "./lib/catalog-contracts.mjs";
import { inspectKnowledgeIntegrity } from "./lib/knowledge-integrity.mjs";

const root = resolve(import.meta.dirname, "..");
const manifestPath = join(root, "MANIFEST.sha256");
const failures = [];

function fail(message) {
  failures.push(message);
}

function repoPath(path) {
  return relative(root, path).split(sep).join("/");
}

function gitFiles() {
  const result = spawnSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard"],
    { cwd: root, encoding: "utf8" },
  );
  if (result.status !== 0) {
    throw new Error(`git ls-files failed: ${result.stderr.trim()}`);
  }
  return result.stdout
    .split(/\r?\n/)
    .filter(Boolean)
    .map((path) => path.replaceAll("\\", "/"))
    .filter((path) => path !== "MANIFEST.sha256")
    .sort();
}

function sha256(path) {
  const bytes = readFileSync(join(root, path));
  const canonicalBytes = bytes.includes(0)
    ? bytes
    : Buffer.from(bytes.toString("utf8").replaceAll("\r\n", "\n"));
  return createHash("sha256").update(canonicalBytes).digest("hex");
}

function expectedManifest(files) {
  return `${files.map((path) => `${sha256(path)}  ${path}`).join("\n")}\n`;
}

function checkManifest(files) {
  const expected = expectedManifest(files);
  if (process.argv.includes("--write-manifest")) {
    if (failures.length > 0) {
      fail("Refusing to rewrite MANIFEST.sha256 while earlier repository integrity checks are failing.");
      return;
    }
    writeFileSync(manifestPath, expected, "utf8");
    console.log(`Wrote MANIFEST.sha256 with ${files.length} entries.`);
    return;
  }

  const actual = readFileSync(manifestPath, "utf8").replaceAll("\r\n", "\n");
  if (actual !== expected) {
    fail("MANIFEST.sha256 does not exactly cover and hash every repository file; run node scripts/validate-repository.mjs --write-manifest.");
  }
}

function catalogRecords() {
  const catalog = readFileSync(join(root, "arcforge.catalog.yaml"), "utf8");
  const skillIds = [...catalog.matchAll(/^  - technical_id: ([a-z0-9-]+)$/gm)].map((match) => match[1]);
  const owners = [...catalog.matchAll(/^    owner_papers: \[([^\]]*)\]$/gm)].map((match) =>
    match[1]
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean)
      .map(Number),
  );
  if (skillIds.length !== owners.length) {
    fail(`Catalog parse mismatch: ${skillIds.length} skills but ${owners.length} owner_papers records.`);
  }
  return skillIds.map((id, index) => ({ id, ownerPapers: owners[index] ?? [] }));
}

function checkCatalogAndSkills(records) {
  const skillRoot = join(root, "skills");
  const dirs = readdirSync(skillRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const catalogIds = records.map((record) => record.id).sort();
  if (JSON.stringify(dirs) !== JSON.stringify(catalogIds)) {
    fail(`Catalog/skill-directory parity failed. Catalog: ${catalogIds.join(", ")}; directories: ${dirs.join(", ")}.`);
  }

  for (const id of dirs) {
    const skillPath = join(skillRoot, id, "SKILL.md");
    if (!existsSync(skillPath)) {
      fail(`Missing ${repoPath(skillPath)}.`);
      continue;
    }
    const skill = readFileSync(skillPath, "utf8");
    const name = skill.match(/^name: ([a-z0-9-]+)$/m)?.[1];
    if (name !== id) fail(`${repoPath(skillPath)} frontmatter name is ${name ?? "missing"}, expected ${id}.`);
    if (!/(?:^|\r?\n)## Output Contract\r?\n/.test(skill)) fail(`${repoPath(skillPath)} is missing ## Output Contract.`);
    if (!/(?:^|\r?\n)## Stop Conditions\r?\n/.test(skill)) fail(`${repoPath(skillPath)} is missing ## Stop Conditions.`);
    const lineCount = skill.split(/\r?\n/).length - (skill.endsWith("\n") ? 1 : 0);
    if (lineCount > 500) fail(`${repoPath(skillPath)} has ${lineCount} lines; maximum is 500.`);
  }

  const usingMap = readFileSync(join(root, "skills/using-forge/references/routing-map.md"), "utf8");
  const thinkMap = readFileSync(join(root, "skills/think-forge/references/routing-map.md"), "utf8");
  if (usingMap !== thinkMap) fail("The using-forge and think-forge routing-map copies are not byte-identical.");
}

function checkPaperOwnership(records) {
  const ownership = new Map();
  for (const record of records) {
    for (const paper of record.ownerPapers) {
      if (!Number.isInteger(paper)) {
        fail(`Catalog owner_papers for ${record.id} contains a non-integer value.`);
        continue;
      }
      const owners = ownership.get(paper) ?? [];
      owners.push(record.id);
      ownership.set(paper, owners);

      const prefix = `${String(paper).padStart(3, "0")}-`;
      const paperDir = join(root, "skills", record.id, "references", "papers");
      const copy = existsSync(paperDir)
        ? readdirSync(paperDir).find((name) => name.startsWith(prefix) && name.endsWith(".md"))
        : undefined;
      if (!copy) fail(`Paper ${paper} is owned by ${record.id} but its portable reference copy is missing.`);
    }
  }

  for (let paper = 1; paper <= 147; paper += 1) {
    const owners = ownership.get(paper) ?? [];
    if (owners.length !== 1) fail(`Paper ${paper} must have exactly one owner; found ${owners.length}: ${owners.join(", ") || "none"}.`);
  }
  for (const paper of ownership.keys()) {
    if (paper < 1 || paper > 147) fail(`Catalog owns out-of-range paper ${paper}; expected only 1-147.`);
  }
}

function checkKnowledgeCorpus() {
  const result = inspectKnowledgeIntegrity({
    corpusRoot: join(root, "backend-engineering-knowledge-base"),
  });
  for (const failure of result.failures) {
    fail(`Knowledge corpus: ${failure}`);
  }
  return result;
}

function checkEvaluationEvidence() {
  const result = inspectEvaluationIntegrity({ root });
  for (const failure of result.failures) {
    fail(`Evaluation evidence: ${failure}`);
  }
  return result;
}

function checkCatalogContracts() {
  const result = inspectCatalogContracts({ root });
  for (const failure of result.failures) {
    fail(`Catalog contract: ${failure}`);
  }
  return result;
}

function markdownFiles(path, files = []) {
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    if (entry.name === ".git") continue;
    const full = join(path, entry.name);
    if (entry.isDirectory()) markdownFiles(full, files);
    else if (entry.isFile() && entry.name.endsWith(".md")) files.push(full);
  }
  return files;
}

function checkInternalLinks() {
  const linkPattern = /!?\[[^\]]*\]\((<[^>]+>|[^)\s]+)(?:\s+["'][^"']*["'])?\)/g;
  for (const file of markdownFiles(root)) {
    const content = readFileSync(file, "utf8");
    const citationAnchors = new Set(
      [...content.matchAll(/<a\s+(?:[^>]*?\s)?id=["'](s\d+)["'][^>]*>/gi)].map((match) => match[1].toLowerCase()),
    );
    for (const match of content.matchAll(linkPattern)) {
      let target = match[1];
      if (target.startsWith("<") && target.endsWith(">")) target = target.slice(1, -1);
      if (/^#s\d+$/i.test(target)) {
        const anchor = target.slice(1).toLowerCase();
        if (!citationAnchors.has(anchor)) fail(`${repoPath(file)} links to missing citation anchor ${target}.`);
        continue;
      }
      if (/^(?:https?:|mailto:|tel:)/i.test(target) || target.startsWith("#") || target.startsWith("/")) continue;
      target = target.split("#", 1)[0].split("?", 1)[0];
      if (!target) continue;
      try {
        target = decodeURIComponent(target);
      } catch {
        fail(`${repoPath(file)} contains an invalid URL-encoded link target: ${match[1]}.`);
        continue;
      }
      const resolved = resolve(dirname(file), target);
      if (!existsSync(resolved)) fail(`${repoPath(file)} links to missing path ${match[1]}.`);
      else if (!statSync(resolved).isFile() && !statSync(resolved).isDirectory()) fail(`${repoPath(file)} links to unsupported path ${match[1]}.`);
    }
  }
}

const files = gitFiles();
const records = catalogRecords();
const catalogContracts = checkCatalogContracts();
checkCatalogAndSkills(records);
checkPaperOwnership(records);
const knowledge = checkKnowledgeCorpus();
const evaluations = checkEvaluationEvidence();
checkInternalLinks();
checkManifest(files);

if (failures.length > 0) {
  console.error(`Repository validation failed with ${failures.length} issue(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(
  `Repository validation passed: ${records.length} skills, 147 uniquely owned papers, `
  + `${catalogContracts.summary.catalogCompanions} typed companions, `
  + `${knowledge.paperCount} corpus records, ${knowledge.checksumCount} corpus checksums, `
  + `${evaluations.summary.caseCount} evaluation cases, ${evaluations.summary.resultCount} results, `
  + `${evaluations.summary.rawOutputCount} raw outputs, internal links, and ${files.length} manifest entries.`,
);
