import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import {
  canonicalBytes,
  inspectKnowledgeIntegrity,
  parseChecksumText,
  sha256Hex,
  wordCount,
  writeKnowledgeIntegrity,
} from "../lib/knowledge-integrity.mjs";

function digest(bytes) {
  const normalized = bytes.includes(0)
    ? bytes
    : Buffer.from(bytes.toString("utf8").replaceAll("\r\n", "\n"));
  return createHash("sha256").update(normalized).digest("hex");
}

function createFixture() {
  const corpusRoot = mkdtempSync(join(tmpdir(), "arcforge-knowledge-"));
  mkdirSync(join(corpusRoot, "papers", "systems"), { recursive: true });
  const papers = [
    {
      number: 1,
      title: "One",
      path: "papers/systems/001-one.md",
      layer: "systems",
      category: "test",
      canonical_notes: [],
      subtopics: ["one"],
      relationships: [2],
      source_ids: ["S001"],
    },
    {
      number: 2,
      title: "Two",
      path: "papers/systems/002-two.md",
      layer: "systems",
      category: "test",
      canonical_notes: [],
      subtopics: ["two"],
      relationships: [1],
      source_ids: ["S001"],
    },
  ];
  const contents = ["alpha beta\n", "gamma\r\ndelta\r\n"];
  for (let index = 0; index < papers.length; index += 1) {
    const bytes = Buffer.from(contents[index]);
    const normalized = canonicalBytes(bytes);
    const paper = papers[index];
    writeFileSync(join(corpusRoot, paper.path), bytes);
    paper.word_count = wordCount(normalized.toString("utf8"));
    paper.byte_count = normalized.length;
    paper.sha256 = sha256Hex(normalized);
  }

  const manifest = {
    corpus: {
      name: "Fixture",
      paper_count: papers.length,
      paper_word_count: papers.reduce((sum, paper) => sum + paper.word_count, 0),
    },
    papers,
    sources: [{ id: "S001", title: "Fixture source" }],
  };
  writeFileSync(join(corpusRoot, "README.md"), "fixture\r\n", "utf8");
  writeFileSync(
    join(corpusRoot, "manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );

  const checksumPaths = [
    "README.md",
    "manifest.json",
    "papers/systems/001-one.md",
    "papers/systems/002-two.md",
  ];
  const checksums = checksumPaths
    .map((path) => `${digest(readFileSync(join(corpusRoot, path)))}  ${path}`)
    .join("\n");
  writeFileSync(join(corpusRoot, "checksums.sha256"), `${checksums}\n`, "utf8");

  return { corpusRoot, checksumPaths };
}

function withFixture(run) {
  const fixture = createFixture();
  try {
    return run(fixture);
  } finally {
    rmSync(fixture.corpusRoot, { recursive: true, force: true });
  }
}

function inspectFixture(corpusRoot) {
  return inspectKnowledgeIntegrity({
    corpusRoot,
    expectedPaperCount: 2,
    reviewedChecksumSupportPaths: ["README.md", "manifest.json"],
  });
}

function writeFixture(corpusRoot) {
  return writeKnowledgeIntegrity({
    corpusRoot,
    expectedPaperCount: 2,
    reviewedChecksumSupportPaths: ["README.md", "manifest.json"],
  });
}

test("text hashing normalizes CRLF while binary hashing preserves raw bytes", () => {
  const lf = Buffer.from("alpha\nbeta\n");
  const crlf = Buffer.from("alpha\r\nbeta\r\n");
  assert.deepEqual(canonicalBytes(crlf), lf);
  assert.equal(sha256Hex(canonicalBytes(crlf)), sha256Hex(lf));

  const binary = Buffer.from([0, 13, 10, 255]);
  assert.deepEqual(canonicalBytes(binary), binary);
  assert.equal(
    sha256Hex(canonicalBytes(binary)),
    createHash("sha256").update(binary).digest("hex"),
  );
});

test("a correct manifest and checksum set passes every integrity check", () =>
  withFixture(({ corpusRoot }) => {
    const result = inspectFixture(corpusRoot);
    assert.deepEqual(result.failures, []);
    assert.equal(result.paperCount, 2);
    assert.equal(result.checksumCount, 4);
  }));

test("changed paper content reports each stale computed field with its path", () =>
  withFixture(({ corpusRoot }) => {
    writeFileSync(
      join(corpusRoot, "papers/systems/001-one.md"),
      "alpha beta gamma delta\n",
      "utf8",
    );
    const result = inspectFixture(corpusRoot);
    const joined = result.failures.join("\n");
    assert.match(joined, /papers\/systems\/001-one\.md.*word_count/);
    assert.match(joined, /papers\/systems\/001-one\.md.*byte_count/);
    assert.match(joined, /papers\/systems\/001-one\.md.*sha256/);
    assert.match(joined, /checksums\.sha256.*papers\/systems\/001-one\.md/);
  }));

test("write mode updates values without changing checksum membership or order", () =>
  withFixture(({ corpusRoot, checksumPaths }) => {
    writeFileSync(
      join(corpusRoot, "papers/systems/002-two.md"),
      "gamma delta epsilon\n",
      "utf8",
    );
    writeFileSync(join(corpusRoot, "README.md"), "updated fixture\n", "utf8");

    const result = writeFixture(corpusRoot);
    assert.deepEqual(result.failures, []);

    const entries = parseChecksumText(
      readFileSync(join(corpusRoot, "checksums.sha256"), "utf8"),
    );
    assert.deepEqual(entries.map((entry) => entry.path), checksumPaths);

    const manifest = JSON.parse(
      readFileSync(join(corpusRoot, "manifest.json"), "utf8"),
    );
    assert.equal(manifest.papers[1].word_count, 3);
    assert.equal(
      manifest.corpus.paper_word_count,
      manifest.papers.reduce((sum, paper) => sum + paper.word_count, 0),
    );
  }));

test("checksum parsing rejects malformed, duplicate, absolute, and escaping paths", () => {
  assert.throws(
    () => parseChecksumText("not-a-checksum  README.md\n"),
    /line 1.*malformed/,
  );
  assert.throws(
    () =>
      parseChecksumText(
        `${"0".repeat(64)}  README.md\n${"1".repeat(64)}  README.md\n`,
      ),
    /duplicate.*README\.md/,
  );
  assert.throws(
    () => parseChecksumText(`${"0".repeat(64)}  ../outside.md\n`),
    /unsafe path/,
  );
  assert.throws(
    () => parseChecksumText(`${"0".repeat(64)}  C:\\outside.md\n`),
    /unsafe path/,
  );
});

test("manifest IDs, paths, and canonical paper coverage must be exact", () =>
  withFixture(({ corpusRoot }) => {
    const manifestPath = join(corpusRoot, "manifest.json");
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    manifest.papers[1].number = 3;
    manifest.papers[1].path = "papers/systems/001-one.md";
    writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

    const result = inspectFixture(corpusRoot);
    const joined = result.failures.join("\n");
    assert.match(joined, /paper numbers.*1-2/);
    assert.match(joined, /duplicate manifest paper path/);
    assert.match(joined, /canonical paper coverage/);
  }));

test("paper numbers must match their canonical filename prefixes", () =>
  withFixture(({ corpusRoot }) => {
    const manifestPath = join(corpusRoot, "manifest.json");
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    [manifest.papers[0].number, manifest.papers[1].number] = [
      manifest.papers[1].number,
      manifest.papers[0].number,
    ];
    writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

    const result = inspectFixture(corpusRoot);
    assert.match(result.failures.join("\n"), /path prefix does not match its number/i);
  }));

test("the reviewed checksum membership and order cannot define itself", () =>
  withFixture(({ corpusRoot }) => {
    const checksumPath = join(corpusRoot, "checksums.sha256");
    const lines = readFileSync(checksumPath, "utf8").trimEnd().split("\n");
    lines.splice(2, 1);
    writeFileSync(checksumPath, `${lines.join("\n")}\n`, "utf8");
    const before = readFileSync(checksumPath);

    const result = inspectFixture(corpusRoot);
    assert.match(result.failures.join("\n"), /reviewed path set\/order mismatch.*001-one\.md/i);
    assert.throws(() => writeFixture(corpusRoot), /structural integrity checks failed/i);
    assert.deepEqual(readFileSync(checksumPath), before);
  }));

test("check mode never mutates integrity artifacts", () =>
  withFixture(({ corpusRoot }) => {
    const manifestPath = join(corpusRoot, "manifest.json");
    const checksumsPath = join(corpusRoot, "checksums.sha256");
    const beforeManifest = readFileSync(manifestPath);
    const beforeChecksums = readFileSync(checksumsPath);
    writeFileSync(
      join(corpusRoot, "papers/systems/001-one.md"),
      "mutated content\n",
      "utf8",
    );

    const result = inspectFixture(corpusRoot);
    assert.notEqual(result.failures.length, 0);
    assert.deepEqual(readFileSync(manifestPath), beforeManifest);
    assert.deepEqual(readFileSync(checksumsPath), beforeChecksums);
  }));
