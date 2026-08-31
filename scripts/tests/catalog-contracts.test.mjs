import assert from "node:assert/strict";
import { resolve } from "node:path";
import test from "node:test";

import {
  compareCompanionSets,
  inspectCatalogContracts,
  parseFrontmatter,
  parseInlineCompanion,
  parsePrimaryCompanions,
  parseRoutingMap,
  validateCompanionRows,
  validateRecordProjection,
} from "../lib/catalog-contracts.mjs";

const repositoryRoot = resolve(import.meta.dirname, "../..");
const knownSkills = new Set(["alpha", "beta", "async-messaging", "transactions-consistency"]);

function row(type, skill, overrides = {}) {
  return {
    type,
    skill,
    when: "the condition applies",
    transfers: "the input",
    missing: "preserve the requirement",
    ...overrides,
  };
}

test("companion set comparison reports missing, extra, and type-changed pairs", () => {
  const expected = [row("required", "alpha"), row("recommended", "beta")];
  assert.deepEqual(compareCompanionSets(expected, [row("required", "alpha")], "fixture"), [
    "fixture is missing recommended:beta.",
  ]);
  assert.deepEqual(compareCompanionSets(expected, [...expected, row("handoff", "async-messaging")], "fixture"), [
    "fixture has extra handoff:async-messaging.",
  ]);
  assert.deepEqual(compareCompanionSets(expected, [row("recommended", "alpha"), row("recommended", "beta")], "fixture"), [
    "fixture is missing required:alpha.",
    "fixture has extra recommended:alpha.",
  ]);
});

test("routing-map projection rejects a stale companion condition", () => {
  const catalogRecord = {
    id: "alpha",
    displayName: "Alpha",
    domain: "alpha work",
    positiveTriggers: ["alpha"],
    negativeTriggers: ["beta"],
    companions: [row("required", "beta", { when: "the complete canonical condition applies" })],
  };
  const mapRecord = {
    ...catalogRecord,
    companions: [row("required", "beta", { when: "a shortened condition applies" })],
  };

  const failures = validateRecordProjection(catalogRecord, mapRecord, undefined, knownSkills);
  assert.ok(failures.some((failure) => /required:beta.*condition differs/i.test(failure)));
});

test("companion validation rejects duplicates, invalid types, unknown skills, and blank contract fields", () => {
  const failures = validateCompanionRows([
    row("required", "alpha"),
    row("required", "alpha"),
    row("invented", "unknown", { when: "", transfers: "", missing: "" }),
  ], knownSkills, "fixture", { catalog: true });
  assert.ok(failures.some((failure) => failure.includes("repeats required:alpha")));
  assert.ok(failures.some((failure) => failure.includes("invalid type invented")));
  assert.ok(failures.some((failure) => failure.includes("unknown skill unknown")));
  assert.ok(failures.some((failure) => failure.includes("blank when")));
  assert.ok(failures.some((failure) => failure.includes("blank transfers")));
  assert.ok(failures.some((failure) => failure.includes("blank missing behavior")));
});

test("inline catalog parsing fails closed on ambiguous or missing fields", () => {
  assert.throws(
    () => parseInlineCompanion('{type: required, skill: alpha, when: "x", missing: "y"}'),
    /unsupported or ambiguous/,
  );
  assert.throws(
    () => parseInlineCompanion('{type: required, skill: alpha, when: x, transfers: "y", missing: "z"}'),
    /unsupported or ambiguous/,
  );
});

test("primary table parser accepts documented syntax and rejects malformed rows", () => {
  const valid = [
    "## Companion Skills and Standalone Safety",
    "",
    "| Type | When | Companion | Missing companion behavior |",
    "|---|---|---|---|",
    "| **Optional depth** | Expected state needs analysis | `transactions-consistency` | Keep expected state explicit. |",
    "",
  ].join("\n");
  assert.deepEqual(parsePrimaryCompanions(valid), [{
    type: "optional-depth",
    skill: "transactions-consistency",
    when: "Expected state needs analysis",
    missing: "Keep expected state explicit.",
  }]);
  assert.throws(() => parsePrimaryCompanions(valid.replace("**Optional depth**", "optional")), /unsupported companion row/);
});

test("frontmatter parser allows only name and description and detects description drift", () => {
  const text = '---\nname: alpha\ndescription: "Use alpha."\n---\n\n# Alpha\n';
  assert.deepEqual(parseFrontmatter(text), { name: "alpha", description: "Use alpha." });
  assert.throws(() => parseFrontmatter(text.replace("---\n\n#", "owner: team\n---\n\n#")), /unsupported field owner/);
  const catalogRecord = {
    id: "alpha",
    displayName: "Alpha",
    domain: "alpha work",
    positiveTriggers: ["alpha"],
    negativeTriggers: ["beta"],
    companions: [row("required", "beta")],
  };
  const mapRecord = { ...catalogRecord };
  assert.equal(parseFrontmatter(text).description === "Different catalog description", false);
  assert.deepEqual(validateRecordProjection(catalogRecord, mapRecord, [row("required", "beta")], knownSkills), []);
});

test("routing maps that are byte-equal to each other can still be stale relative to catalog", () => {
  const map = [
    "### `alpha` — Alpha",
    "",
    "- **Owns:** alpha work.",
    "- **Route here when:** alpha.",
    "- **Do not route here for:** beta.",
    "- **Companions:** recommended `beta` when extra depth applies.",
    "",
    "## Installation groups",
  ].join("\n");
  const parsed = parseRoutingMap(map)[0];
  const catalogRecord = {
    id: "alpha",
    displayName: "Alpha",
    domain: "alpha work",
    positiveTriggers: ["alpha"],
    negativeTriggers: ["beta"],
    companions: [row("required", "beta")],
  };
  const failures = validateRecordProjection(catalogRecord, parsed, undefined, knownSkills);
  assert.ok(failures.some((failure) => failure.includes("missing required:beta")));
  assert.ok(failures.some((failure) => failure.includes("extra recommended:beta")));
});

test("paper 047 cannot be routed from migration-evolution to transactions-consistency", () => {
  const catalogRecord = {
    id: "migration-evolution",
    displayName: "Migration",
    domain: "migration",
    positiveTriggers: ["migration"],
    negativeTriggers: ["new design"],
    companions: [row("required", "transactions-consistency", { when: "paper 047 is in scope" })],
  };
  const mapRecord = {
    id: "migration-evolution",
    displayName: "Migration",
    domain: "migration",
    positiveTriggers: ["migration"],
    negativeTriggers: ["new design"],
    companions: catalogRecord.companions,
  };
  const failures = validateRecordProjection(catalogRecord, mapRecord, catalogRecord.companions, knownSkills);
  assert.ok(failures.some((failure) => failure.includes("misroutes paper 047")));
});

test("the two routing skills remain valid map-backed records", () => {
  const result = inspectCatalogContracts({ root: repositoryRoot });
  assert.equal(result.summary.mapBackedSkills, 2);
  assert.equal(result.failures.some((failure) => /using-forge.*missing.*companion heading/i.test(failure)), false);
  assert.equal(result.failures.some((failure) => /think-forge.*missing.*companion heading/i.test(failure)), false);
});

test("the live catalog, primary tables, and both routing maps have exact contract parity", () => {
  const result = inspectCatalogContracts({ root: repositoryRoot });
  assert.deepEqual(result.failures, []);
  assert.equal(result.summary.catalogRecords, 18);
  assert.equal(result.summary.primaryTables, 16);
  assert.equal(result.summary.mapBackedSkills, 2);
});
