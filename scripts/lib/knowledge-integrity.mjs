import { createHash } from "node:crypto";
import {
  existsSync,
  readFileSync,
  readdirSync,
  realpathSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { isAbsolute, relative, resolve, sep, win32 } from "node:path";

const defaultReviewedChecksumSupportPaths = [
  "ONTOLOGY.md",
  "README.md",
  "RESEARCH-METHOD.md",
  "SOURCES.md",
  "knowledge-graph.json",
  "manifest.json",
  "original/Pasted text.txt",
];

function displayPath(path) {
  return path.split(sep).join("/");
}

function pushFailure(state, message, structural = false) {
  state.failures.push(message);
  if (structural) state.structuralFailures.push(message);
}

function safeRelativePath(path, label) {
  if (
    typeof path !== "string"
    || path.length === 0
    || path.includes("\0")
    || path.includes("\\")
    || isAbsolute(path)
    || win32.isAbsolute(path)
    || path.startsWith("/")
    || path.split("/").some((segment) => segment === "" || segment === "." || segment === "..")
  ) {
    throw new Error(`${label} contains an unsafe path`);
  }
  return path;
}

function resolveContained(root, path, label) {
  safeRelativePath(path, label);
  const full = resolve(root, path);
  const lexical = relative(root, full);
  if (lexical === ".." || lexical.startsWith(`..${sep}`) || isAbsolute(lexical)) {
    throw new Error(`${label} contains unsafe path ${path}`);
  }
  if (existsSync(full)) {
    const realRoot = realpathSync(root);
    const realFull = realpathSync(full);
    const realRelative = relative(realRoot, realFull);
    if (
      realRelative === ".."
      || realRelative.startsWith(`..${sep}`)
      || isAbsolute(realRelative)
    ) {
      throw new Error(`${label} resolves outside the corpus root: ${path}`);
    }
  }
  return full;
}

function markdownFiles(root, path = "papers", files = []) {
  const full = resolveContained(root, path, "paper directory");
  if (!existsSync(full)) return files;
  for (const entry of readdirSync(full, { withFileTypes: true })) {
    const child = `${path}/${entry.name}`;
    if (entry.isDirectory()) markdownFiles(root, child, files);
    else if (entry.isFile() && entry.name.endsWith(".md")) files.push(child);
  }
  return files;
}

function countBy(items, field) {
  const counts = {};
  for (const item of items) {
    const value = item?.[field];
    if (typeof value === "string") counts[value] = (counts[value] ?? 0) + 1;
  }
  return counts;
}

function compareAggregate(state, label, actual, expected) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    pushFailure(
      state,
      `manifest.json ${label} is ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`,
    );
  }
}

function newlineStyle(text) {
  return text.includes("\r\n") ? "\r\n" : "\n";
}

function serializeJson(value, newline) {
  return `${JSON.stringify(value, null, 2).replaceAll("\n", newline)}${newline}`;
}

export function canonicalBytes(bytes) {
  const buffer = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
  if (buffer.includes(0)) return Buffer.from(buffer);
  return Buffer.from(buffer.toString("utf8").replaceAll("\r\n", "\n"));
}

export function sha256Hex(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

export function wordCount(text) {
  const normalized = text.trim();
  return normalized === "" ? 0 : normalized.split(/\s+/u).length;
}

export function parseChecksumText(text) {
  const lines = text.replaceAll("\r\n", "\n").split("\n");
  if (lines.at(-1) === "") lines.pop();
  const seen = new Set();
  return lines.map((line, index) => {
    const match = line.match(/^([0-9a-f]{64})  (.+)$/);
    if (!match) {
      throw new Error(`checksums.sha256 line ${index + 1} is malformed`);
    }
    const path = safeRelativePath(match[2], `checksums.sha256 line ${index + 1}`);
    if (seen.has(path)) {
      throw new Error(`checksums.sha256 contains duplicate path ${path}`);
    }
    seen.add(path);
    return { sha256: match[1], path };
  });
}

export function formatChecksumText(entries, newline = "\n") {
  return `${entries.map((entry) => `${entry.sha256}  ${entry.path}`).join(newline)}${newline}`;
}

export function inspectKnowledgeIntegrity({
  corpusRoot,
  expectedPaperCount = 147,
  reviewedChecksumSupportPaths = defaultReviewedChecksumSupportPaths,
} = {}) {
  if (!corpusRoot) throw new Error("corpusRoot is required");
  const root = resolve(corpusRoot);
  const state = {
    failures: [],
    structuralFailures: [],
  };
  const manifestPath = resolve(root, "manifest.json");
  const checksumsPath = resolve(root, "checksums.sha256");
  let manifestText = "";
  let checksumText = "";
  let manifest;
  let checksumEntries = [];

  try {
    manifestText = readFileSync(manifestPath, "utf8");
    manifest = JSON.parse(manifestText);
  } catch (error) {
    pushFailure(state, `manifest.json cannot be parsed: ${error.message}`, true);
  }

  try {
    checksumText = readFileSync(checksumsPath, "utf8");
    checksumEntries = parseChecksumText(checksumText);
  } catch (error) {
    pushFailure(state, error.message, true);
  }

  const papers = Array.isArray(manifest?.papers) ? manifest.papers : [];
  if (!Array.isArray(manifest?.papers)) {
    pushFailure(state, "manifest.json papers must be an array", true);
  }
  if (!manifest?.corpus || typeof manifest.corpus !== "object") {
    pushFailure(state, "manifest.json corpus must be an object", true);
  }

  const updatedManifest = manifest ? JSON.parse(JSON.stringify(manifest)) : undefined;
  const numbers = [];
  const seenNumbers = new Set();
  const manifestPaths = [];
  const seenPaths = new Set();
  const computedPapers = [];

  for (let index = 0; index < papers.length; index += 1) {
    const paper = papers[index];
    const number = paper?.number;
    if (!Number.isInteger(number)) {
      pushFailure(state, `manifest.json papers[${index}].number must be an integer`, true);
    } else {
      numbers.push(number);
      if (seenNumbers.has(number)) {
        pushFailure(state, `manifest.json contains duplicate paper number ${number}`, true);
      }
      seenNumbers.add(number);
    }

    const path = paper?.path;
    try {
      safeRelativePath(path, `manifest.json paper ${number ?? index}`);
      if (!path.startsWith("papers/") || !path.endsWith(".md")) {
        throw new Error(`manifest.json paper ${number ?? index} path must be below papers/ and end in .md: ${path}`);
      }
      const paperPrefix = path.match(/\/([0-9]{3})-[^/]+\.md$/u)?.[1];
      if (Number.isInteger(number) && paperPrefix !== String(number).padStart(3, "0")) {
        pushFailure(state, `manifest.json paper ${number} path prefix does not match its number: ${path}`, true);
      }
      manifestPaths.push(path);
      if (seenPaths.has(path)) {
        pushFailure(state, `manifest.json contains duplicate manifest paper path ${path}`, true);
      }
      seenPaths.add(path);
      const full = resolveContained(root, path, `manifest.json paper ${number ?? index}`);
      if (!existsSync(full) || !statSync(full).isFile()) {
        pushFailure(state, `manifest.json paper path is missing: ${path}`, true);
        continue;
      }
      const raw = readFileSync(full);
      if (raw.includes(0)) {
        pushFailure(state, `${path} contains NUL; canonical papers must be UTF-8 text`, true);
        continue;
      }
      const bytes = canonicalBytes(raw);
      const computed = {
        word_count: wordCount(bytes.toString("utf8")),
        byte_count: bytes.length,
        sha256: sha256Hex(bytes),
      };
      computedPapers.push({ ...paper, ...computed });
      for (const field of ["word_count", "byte_count", "sha256"]) {
        if (paper[field] !== computed[field]) {
          pushFailure(
            state,
            `${path} ${field} is ${JSON.stringify(paper[field])}, expected ${JSON.stringify(computed[field])}`,
          );
        }
        if (updatedManifest?.papers?.[index]) {
          updatedManifest.papers[index][field] = computed[field];
        }
      }
    } catch (error) {
      pushFailure(state, error.message, true);
    }
  }

  const expectedNumbers = Array.from(
    { length: expectedPaperCount },
    (_, index) => index + 1,
  );
  const uniqueNumbers = [...seenNumbers].sort((a, b) => a - b);
  if (JSON.stringify(uniqueNumbers) !== JSON.stringify(expectedNumbers)) {
    pushFailure(
      state,
      `manifest.json paper numbers must be exactly 1-${expectedPaperCount}; found ${uniqueNumbers.join(", ") || "none"}`,
      true,
    );
  }
  if (papers.length !== expectedPaperCount) {
    pushFailure(
      state,
      `manifest.json contains ${papers.length} paper records, expected ${expectedPaperCount}`,
      true,
    );
  }

  let diskPaperPaths = [];
  try {
    diskPaperPaths = markdownFiles(root).sort();
  } catch (error) {
    pushFailure(state, error.message, true);
  }
  const uniqueManifestPaths = [...new Set(manifestPaths)].sort();
  if (JSON.stringify(uniqueManifestPaths) !== JSON.stringify(diskPaperPaths)) {
    const missingFromManifest = diskPaperPaths.filter((path) => !seenPaths.has(path));
    const missingOnDisk = uniqueManifestPaths.filter((path) => !diskPaperPaths.includes(path));
    pushFailure(
      state,
      `canonical paper coverage mismatch; missing from manifest: ${missingFromManifest.join(", ") || "none"}; missing on disk: ${missingOnDisk.join(", ") || "none"}`,
      true,
    );
  }

  let expectedChecksumPaths = [];
  try {
    const supportPaths = reviewedChecksumSupportPaths.map((path, index) =>
      safeRelativePath(path, `reviewed checksum support path ${index + 1}`));
    if (new Set(supportPaths).size !== supportPaths.length) {
      throw new Error("reviewed checksum support paths contain a duplicate");
    }
    expectedChecksumPaths = [...supportPaths, ...diskPaperPaths];
    const actualChecksumPaths = checksumEntries.map((entry) => entry.path);
    if (JSON.stringify(actualChecksumPaths) !== JSON.stringify(expectedChecksumPaths)) {
      const missing = expectedChecksumPaths.filter((path) => !actualChecksumPaths.includes(path));
      const unexpected = actualChecksumPaths.filter((path) => !expectedChecksumPaths.includes(path));
      pushFailure(
        state,
        `checksums.sha256 reviewed path set/order mismatch; missing: ${missing.join(", ") || "none"}; unexpected: ${unexpected.join(", ") || "none"}`,
        true,
      );
    }
  } catch (error) {
    pushFailure(state, error.message, true);
  }

  if (updatedManifest?.corpus) {
    const computedWordCount = computedPapers.reduce(
      (sum, paper) => sum + paper.word_count,
      0,
    );
    const computedSubtopicCount = papers.reduce(
      (sum, paper) => sum + (Array.isArray(paper?.subtopics) ? paper.subtopics.length : 0),
      0,
    );
    const computedLayers = countBy(papers, "layer");
    const computedCategories = countBy(papers, "category");
    const aggregateUpdates = {
      paper_count: papers.length,
      paper_word_count: computedWordCount,
      canonical_subtopic_count: computedSubtopicCount,
      layers: computedLayers,
      categories: computedCategories,
    };
    for (const [field, expected] of Object.entries(aggregateUpdates)) {
      if (Object.hasOwn(manifest.corpus, field)) {
        compareAggregate(state, `corpus.${field}`, manifest.corpus[field], expected);
        updatedManifest.corpus[field] = expected;
      }
    }
  }

  for (const entry of checksumEntries) {
    try {
      const full = resolveContained(root, entry.path, "checksums.sha256");
      if (!existsSync(full) || !statSync(full).isFile()) {
        pushFailure(state, `checksums.sha256 path is missing: ${entry.path}`, true);
        continue;
      }
      const actual = sha256Hex(canonicalBytes(readFileSync(full)));
      if (entry.sha256 !== actual) {
        pushFailure(
          state,
          `checksums.sha256 hash for ${entry.path} is ${entry.sha256}, expected ${actual}`,
        );
      }
    } catch (error) {
      pushFailure(state, error.message, true);
    }
  }

  const manifestNewline = newlineStyle(manifestText);
  const checksumNewline = newlineStyle(checksumText);
  const updatedManifestText = updatedManifest
    ? serializeJson(updatedManifest, manifestNewline)
    : "";

  return {
    ...state,
    paperCount: papers.length,
    checksumCount: checksumEntries.length,
    checksumEntries,
    expectedChecksumPaths,
    updatedManifest,
    updatedManifestText,
    manifestNewline,
    checksumNewline,
  };
}

export function writeKnowledgeIntegrity(options = {}) {
  const root = resolve(options.corpusRoot);
  const before = inspectKnowledgeIntegrity(options);
  if (before.structuralFailures.length > 0) {
    throw new Error(
      `Refusing to write because structural integrity checks failed:\n- ${before.structuralFailures.join("\n- ")}`,
    );
  }

  writeFileSync(resolve(root, "manifest.json"), before.updatedManifestText, "utf8");
  const updatedEntries = before.checksumEntries.map((entry) => {
    const full = resolveContained(root, entry.path, "checksums.sha256");
    return {
      sha256: sha256Hex(canonicalBytes(readFileSync(full))),
      path: entry.path,
    };
  });
  writeFileSync(
    resolve(root, "checksums.sha256"),
    formatChecksumText(updatedEntries, before.checksumNewline),
    "utf8",
  );
  return inspectKnowledgeIntegrity(options);
}

export function repositoryRelativePath(root, path) {
  return displayPath(relative(root, path));
}
