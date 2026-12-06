import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { expandPaperRanges, parseCanonicalScope } from "./research.mjs";

const rules = new URL("../backend-engineering-knowledge-base/rules/", import.meta.url);
const readJson = (path) => JSON.parse(readFileSync(new URL(path, rules), "utf8"));

test("ownership ranges are inclusive and reject ambiguous or reversed IDs", () => {
  assert.deepEqual(expandPaperRanges(["003", "084-086", "147"]), [3, 84, 85, 86, 147]);
  assert.throws(() => expandPaperRanges(["086-084"]));
  assert.throws(() => expandPaperRanges(["3"]));
  assert.throws(() => expandPaperRanges(["000"]));
});

test("scope parser preserves exact bullet semantics and excludes supplemental prose", () => {
  const scope = parseCanonicalScope([
    "# 146. Checklist", "", "* Current candidate", "---", "* Supplemental",
    "# 147. Versioning", "", "* Mutable ref, immutable OID",
    "## Source appendix", "* Extra", "",
  ].join("\n"));
  assert.deepEqual([...scope], [
    [146, { title: "Checklist", subtopics: ["Current candidate"] }],
    [147, { title: "Versioning", subtopics: ["Mutable ref, immutable OID"] }],
  ]);
  assert.throws(() => parseCanonicalScope("# 1. A\n# 1. B\n"));
});

test("the rule schema accepts the highest canonical ID and rejects values beyond it", () => {
  const validate = addFormats(new Ajv2020()).compile(readJson("critical-rules.schema.json"));
  const data = readJson("critical-rules.json");
  assert.equal(validate(data), true);
  data.rules[0].owner.paper = 147;
  assert.equal(validate(data), true);
  data.rules[0].owner.paper = 148;
  assert.equal(validate(data), false);
});

test("an in-repository coverage report does not invalidate the manifest", () => {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const report = fileURLToPath(new URL("../.coverage-test.json", import.meta.url));
  try {
    execFileSync(process.execPath, ["scripts/research.mjs", "--coverage", report], {
      cwd: root, stdio: "pipe",
    });
  } finally {
    rmSync(report, { force: true });
  }
});
