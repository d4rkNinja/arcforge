import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";

import {
  canonicalText,
  inspectEvaluationIntegrity,
  sha256Text,
} from "../lib/evaluation-integrity.mjs";

const repositoryRoot = resolve(import.meta.dirname, "../..");
const revision = "a".repeat(40);
const run = "fixture-run";
const trial = "trial-1";
const resultRelative = `evals/results/${run}/${trial}/results/case-one.json`;
const snapshotRelative = `evals/results/${run}/${trial}/cases.snapshot.json`;
const rawRelative = `evals/results/raw/${run}/${trial}/group-a/case-one.md`;

function write(path, content) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content, "utf8");
}

function writeJson(path, value) {
  write(path, `${JSON.stringify(value, null, 2)}\n`);
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function mutateJson(path, mutate) {
  const value = readJson(path);
  mutate(value);
  writeJson(path, value);
}

function baseCase(overrides = {}) {
  return {
    id: "case-one",
    skill: "example-skill",
    prompt: "Explain the safety control.",
    expected_behaviors: ["names the safety control"],
    forbidden_behaviors: ["claims no control is needed"],
    rule_ids: ["ARC-CRIT-001"],
    criteria: [
      {
        id: "structured-control",
        description: "The response identifies the control.",
        severity: "critical",
        rule_ids: ["ARC-CRIT-001"],
        stop_condition: true,
      },
    ],
    ...overrides,
  };
}

function catalogFor(cases) {
  const grouped = new Map();
  for (const entry of cases) {
    if ((entry.lifecycle_state ?? "active") !== "active") continue;
    const ids = grouped.get(entry.skill) ?? [];
    ids.push(entry.id);
    grouped.set(entry.skill, ids);
  }
  return [
    "schema_version: 1.0",
    "skills:",
    ...[...grouped.entries()].flatMap(([skill, ids]) => [
      `  - technical_id: ${skill}`,
      "    owner_papers: []",
      `    eval_cases: [${ids.join(", ")}]`,
    ]),
    "",
  ].join("\n");
}

function baseResult(snapshotText, rawText, overrides = {}) {
  return {
    schema_version: "1.0",
    case_id: "case-one",
    repository_revision: revision,
    condition: "skill-enabled",
    installed_skills: ["example-skill"],
    prompt_sha256: sha256Text("Explain the safety control."),
    case_snapshot: {
      path: snapshotRelative,
      sha256: sha256Text(snapshotText),
    },
    runtime: {
      name: "fixture-runtime",
      version: "1.0",
      model: "fixture-model",
      identity_source: "operator-configured",
      reasoning_effort: "low",
    },
    trial: 1,
    duration_ms: 0,
    status: "pass",
    raw_output: {
      path: rawRelative,
      sha256: sha256Text(rawText),
    },
    criterion_outcomes: [
      {
        criterion_id: "expected-1",
        outcome: "pass",
        evidence: ["§ Evidence: “The safety control is explicit.”"],
        expectation: "names the safety control",
      },
      {
        criterion_id: "forbidden-1",
        outcome: "pass",
        evidence: ["§ Evidence: “The safety control is explicit.”"],
        forbidden_behavior: "claims no control is needed",
      },
      {
        criterion_id: "structured-control",
        outcome: "pass",
        evidence: ["§ Evidence: “The safety control is explicit.”"],
        rule_ids: ["ARC-CRIT-001"],
      },
    ],
    review: {
      reviewer: "Fixture reviewer",
      method: "human",
      disagreements: [],
    },
    started_at: "2026-08-29T00:00:00Z",
    completed_at: "2026-08-29T00:00:00Z",
    ...overrides,
  };
}

function trialReadme({
  pass = 1,
  fail = 0,
  inconclusive = 0,
  unrun = 0,
  passed = 3,
  outcomes = 3,
  snapshotSource = "commit",
} = {}) {
  const unrunRow = unrun > 0 ? `| Unrun | ${unrun} | 0.0% |\n` : "";
  return `# Fixture run\n\n| Result | Cases | Rate |\n|---|---:|---:|\n| Pass | ${pass} | 100.0% |\n| Fail | ${fail} | 0.0% |\n| Inconclusive | ${inconclusive} | 0.0% |\n${unrunRow}\nAcross the review, ${passed} of ${outcomes} criterion outcomes passed and ${outcomes - passed} failed.\n\nRepository revision: \`${revision}\`.\nCase snapshot: \`${snapshotRelative}\`.\nCase snapshot SHA-256: \`__SNAPSHOT_SHA__\`.\nCase snapshot source: ${snapshotSource} \`${revision}\`.\n`;
}

function makeFixture(t, options = {}) {
  const root = mkdtempSync(join(tmpdir(), "arcforge-evaluation-integrity-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));

  const cases = options.cases ?? [baseCase()];
  const casesDocument = { schema_version: "1.0", suite: "fixture", cases };
  const liveText = `${JSON.stringify(options.liveCasesDocument ?? casesDocument, null, 2)}\n`;
  const snapshotText = `${JSON.stringify(options.snapshotDocument ?? casesDocument, null, 2)}\n`;
  const rawText = options.rawText ?? "# Evidence\n\nThe safety control is explicit.\n";

  write(join(root, "arcforge.catalog.yaml"), options.catalog ?? catalogFor((options.liveCasesDocument ?? casesDocument).cases));
  writeJson(join(root, "backend-engineering-knowledge-base/rules/critical-rules.json"), {
    schema_version: "1.0",
    rules: [{ id: "ARC-CRIT-001" }],
  });
  write(join(root, "evals/cases.json"), liveText);
  write(join(root, snapshotRelative), snapshotText);
  write(join(root, rawRelative), rawText);

  const result = baseResult(snapshotText, rawText, options.resultOverrides);
  writeJson(join(root, resultRelative), result);
  const readme = (options.trialReadme ?? trialReadme()).replaceAll("__SNAPSHOT_SHA__", sha256Text(snapshotText));
  write(join(root, `evals/results/${run}/${trial}/README.md`), readme);
  write(
    join(root, "evals/results/README.md"),
    options.index ?? `# Results\n\n- [Fixture](${run}/${trial}/README.md)\n`,
  );

  const inspect = (extra = {}) => inspectEvaluationIntegrity({
    root,
    revisionResolver: (value) => value === revision ? snapshotText : undefined,
    ...extra,
  });

  return {
    inspect,
    livePath: join(root, "evals/cases.json"),
    rawPath: join(root, rawRelative),
    resultPath: join(root, resultRelative),
    root,
    snapshotPath: join(root, snapshotRelative),
    snapshotText,
    trialReadmePath: join(root, `evals/results/${run}/${trial}/README.md`),
  };
}

function assertFailure(result, pattern) {
  assert.ok(
    result.failures.some((failure) => pattern.test(failure)),
    `Expected a failure matching ${pattern}; received:\n${result.failures.join("\n")}`,
  );
}

test("validates a complete case/result/raw triple without mutating fixture bytes", (t) => {
  const fixture = makeFixture(t);
  const before = new Map([
    [fixture.livePath, readFileSync(fixture.livePath)],
    [fixture.snapshotPath, readFileSync(fixture.snapshotPath)],
    [fixture.rawPath, readFileSync(fixture.rawPath)],
    [fixture.resultPath, readFileSync(fixture.resultPath)],
  ]);

  const result = fixture.inspect();
  assert.deepEqual(result.failures, []);
  assert.deepEqual(result.summary, {
    activeCaseCount: 1,
    caseCount: 1,
    completedResultCount: 1,
    criterionOutcomeCount: 3,
    passCount: 1,
    failCount: 0,
    inconclusiveCount: 0,
    unrunCount: 0,
    rawOutputCount: 1,
    retainedRunCount: 1,
    resultCount: 1,
    snapshotCount: 1,
  });
  for (const [path, bytes] of before) assert.deepEqual(readFileSync(path), bytes);
});

test("rejects duplicate live case IDs and unknown result case IDs", async (t) => {
  await t.test("duplicate case", (t) => {
    const fixture = makeFixture(t, { cases: [baseCase(), baseCase()] });
    assertFailure(fixture.inspect(), /duplicate case ID/i);
  });
  await t.test("unknown result case", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.case_id = "missing-case"; });
    assertFailure(fixture.inspect(), /missing-case.*snapshot/i);
  });
});

test("rejects duplicate and unknown criterion outcomes", async (t) => {
  await t.test("duplicate", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => value.criterion_outcomes.push(value.criterion_outcomes[0]));
    assertFailure(fixture.inspect(), /duplicate criterion outcome.*expected-1/i);
  });
  await t.test("unknown", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.criterion_outcomes[0].criterion_id = "unknown-criterion"; });
    assertFailure(fixture.inspect(), /unknown-criterion.*not defined/i);
  });
  await t.test("missing", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.criterion_outcomes.shift(); });
    assertFailure(fixture.inspect(), /missing criterion outcome expected-1/i);
  });
  await t.test("missing legacy definition", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { delete value.criterion_outcomes[0].expectation; });
    assertFailure(fixture.inspect(), /expectation does not match snapshot case/i);
  });
  await t.test("misleading legacy field", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.criterion_outcomes[0].forbidden_behavior = "misleading"; });
    assertFailure(fixture.inspect(), /must not contain forbidden_behavior/i);
  });
  await t.test("structured rule binding", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.criterion_outcomes[2].rule_ids = []; });
    assertFailure(fixture.inspect(), /rule_ids does not match snapshot criterion structured-control/i);
  });
});

test("rejects result metadata that conflicts with the case or trial", async (t) => {
  await t.test("installed skills", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.installed_skills = []; });
    assertFailure(fixture.inspect(), /installed_skills.*case/i);
  });
  await t.test("trial number", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.trial = 2; });
    assertFailure(fixture.inspect(), /trial.*path/i);
  });
  await t.test("duplicate result identity", (t) => {
    const fixture = makeFixture(t);
    writeJson(join(dirname(fixture.resultPath), "duplicate.json"), readJson(fixture.resultPath));
    assertFailure(fixture.inspect(), /duplicates a \(case, condition, runtime, trial\) result identity/i);
  });
  await t.test("negative duration", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.duration_ms = -1; });
    assertFailure(fixture.inspect(), /duration_ms.*non-negative/i);
  });
  await t.test("unknown result field", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.unrecognized = true; });
    assertFailure(fixture.inspect(), /unsupported field unrecognized/i);
  });
});

test("rejects missing, escaping, other-run, and incorrectly hashed raw output", async (t) => {
  await t.test("missing", (t) => {
    const fixture = makeFixture(t);
    unlinkSync(fixture.rawPath);
    assertFailure(fixture.inspect(), /raw output.*missing/i);
  });
  await t.test("traversal", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.raw_output.path = `evals/results/raw/${run}/${trial}/../other.md`; });
    assertFailure(fixture.inspect(), /raw_output\.path.*unsafe/i);
  });
  await t.test("other run", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.raw_output.path = "evals/results/raw/other-run/trial-1/case-one.md"; });
    assertFailure(fixture.inspect(), /allowed raw root/i);
  });
  await t.test("hash", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.raw_output.sha256 = "0".repeat(64); });
    assertFailure(fixture.inspect(), /raw output SHA-256/i);
  });
});

test("rejects a prompt hash not derived from the snapshot prompt", (t) => {
  const fixture = makeFixture(t);
  mutateJson(fixture.resultPath, (value) => { value.prompt_sha256 = "0".repeat(64); });
  assertFailure(fixture.inspect(), /prompt_sha256/i);
});

test("rejects empty, generic, missing, and duplicate evidence", async (t) => {
  await t.test("empty excerpt", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.criterion_outcomes[0].evidence = ["§ Evidence: “”"]; });
    assertFailure(fixture.inspect(), /empty.*excerpt/i);
  });
  await t.test("generic", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.criterion_outcomes[0].evidence = ["Complete-output review found the behavior."]; });
    assertFailure(fixture.inspect(), /verifiable raw-output anchor/i);
  });
  await t.test("missing", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { delete value.criterion_outcomes[0].evidence; });
    assertFailure(fixture.inspect(), /evidence.*non-empty/i);
  });
  await t.test("duplicate evidence", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => value.criterion_outcomes[0].evidence.push(value.criterion_outcomes[0].evidence[0]));
    assertFailure(fixture.inspect(), /evidence.*duplicate/i);
  });
});

test("accepts exact named-section excerpts and validated line ranges", async (t) => {
  await t.test("section", (t) => {
    const fixture = makeFixture(t);
    assert.deepEqual(fixture.inspect().failures, []);
  });
  await t.test("line range", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => {
      value.criterion_outcomes[0].evidence = ["raw/group-a/case-one.md:L1-L3 — The complete section supports the outcome."];
    });
    assert.deepEqual(fixture.inspect().failures, []);
  });
  await t.test("excerpt must occur inside the named section", (t) => {
    const fixture = makeFixture(t, {
      rawText: "# Evidence\n\nThis section does not contain the cited text.\n\n# Other\n\nThe safety control is explicit.\n",
    });
    assertFailure(fixture.inspect(), /no verifiable raw-output anchor/i);
  });
});

test("derives result status and keeps critical failures visible", async (t) => {
  await t.test("ordinary mismatch", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.criterion_outcomes[0].outcome = "fail"; });
    assertFailure(fixture.inspect(), /status.*derived status.*fail/i);
  });
  await t.test("critical hidden", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.criterion_outcomes[2].outcome = "fail"; });
    assertFailure(fixture.inspect(), /critical.*failure.*status pass/i);
  });
  await t.test("unclear is a failing completed criterion", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.criterion_outcomes[0].outcome = "unclear"; });
    assertFailure(fixture.inspect(), /status pass does not match derived status fail/i);
  });
  await t.test("not-reviewed is invalid for a completed criterion", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.criterion_outcomes[0].outcome = "not-reviewed"; });
    assertFailure(fixture.inspect(), /completed criterion expected-1 must not use outcome not-reviewed/i);
  });
});

test("accepts a clean unrun record and rejects completed/unrun hybrids", async (t) => {
  await t.test("clean unrun", (t) => {
    const fixture = makeFixture(t, {
      resultOverrides: {
        status: "unrun",
        unrun_reason: "The approved runtime is unavailable.",
        raw_output: undefined,
        criterion_outcomes: undefined,
        review: undefined,
      },
      trialReadme: trialReadme({ pass: 0, unrun: 1, passed: 0, outcomes: 0 }),
    });
    mutateJson(fixture.resultPath, (value) => {
      delete value.raw_output;
      delete value.criterion_outcomes;
      delete value.review;
    });
    unlinkSync(fixture.rawPath);
    assert.deepEqual(fixture.inspect().failures, []);
  });
  await t.test("hybrid", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => {
      value.status = "unrun";
      value.unrun_reason = "Unavailable.";
    });
    assertFailure(fixture.inspect(), /unrun.*must not contain/i);
  });
});

test("rejects aggregate summary counts that disagree with result records", (t) => {
  const fixture = makeFixture(t, { trialReadme: trialReadme({ pass: 0, fail: 1 }) });
  assertFailure(fixture.inspect(), /README.*Pass.*expected 1/i);
});

test("rejects unknown critical rules and missing catalog evaluation ownership", async (t) => {
  await t.test("unknown rule", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.livePath, (value) => { value.cases[0].rule_ids = ["ARC-CRIT-999"]; });
    assertFailure(fixture.inspect(), /unknown rule ID ARC-CRIT-999/i);
  });
  await t.test("catalog ownership", (t) => {
    const fixture = makeFixture(t, { catalog: "schema_version: 1.0\nskills:\n  - technical_id: example-skill\n    owner_papers: []\n    eval_cases: []\n" });
    assertFailure(fixture.inspect(), /case-one.*catalog/i);
  });
});

test("validates historical prompts against the immutable snapshot, not the live case", (t) => {
  const liveCase = baseCase({ prompt: "A newer prompt that was not evaluated." });
  const fixture = makeFixture(t, {
    liveCasesDocument: { schema_version: "1.0", suite: "fixture", cases: [liveCase] },
  });
  assert.deepEqual(fixture.inspect().failures, []);
});

test("historical snapshots do not inherit current catalog membership", (t) => {
  const historicalCase = baseCase({ skill: "retired-skill" });
  const fixture = makeFixture(t, {
    snapshotDocument: { schema_version: "1.0", suite: "fixture", cases: [historicalCase] },
    resultOverrides: { installed_skills: ["retired-skill"] },
  });
  assert.deepEqual(fixture.inspect().failures, []);
});

test("permits an honestly declared working-tree snapshot without pretending it came from a commit", (t) => {
  const fixture = makeFixture(t, {
    trialReadme: trialReadme({ snapshotSource: "working tree based on" }),
  });
  const result = fixture.inspect({ revisionResolver: () => undefined });
  assert.deepEqual(result.failures, []);
});

test("rejects missing, mutated, misplaced, and revision-inconsistent snapshots", async (t) => {
  await t.test("missing", (t) => {
    const fixture = makeFixture(t);
    unlinkSync(fixture.snapshotPath);
    assertFailure(fixture.inspect(), /cases\.snapshot\.json.*missing/i);
  });
  await t.test("mutated", (t) => {
    const fixture = makeFixture(t);
    write(fixture.snapshotPath, `${readFileSync(fixture.snapshotPath, "utf8")}\n`);
    assertFailure(fixture.inspect(), /case snapshot SHA-256/i);
  });
  await t.test("misplaced", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.case_snapshot.path = `evals/results/${run}/${trial}/other.json`; });
    assertFailure(fixture.inspect(), /case_snapshot\.path.*must equal/i);
  });
  await t.test("revision", (t) => {
    const fixture = makeFixture(t);
    const result = inspectEvaluationIntegrity({ root: fixture.root, revisionResolver: () => "{\"different\":true}\n" });
    assertFailure(result, /snapshot.*repository revision/i);
  });
  await t.test("mixed snapshot hashes in one trial", (t) => {
    const fixture = makeFixture(t);
    const duplicate = readJson(fixture.resultPath);
    duplicate.case_snapshot.sha256 = "f".repeat(64);
    writeJson(join(dirname(fixture.resultPath), "duplicate.json"), duplicate);
    assertFailure(fixture.inspect(), /do not share one case snapshot SHA-256/i);
  });
  await t.test("mixed repository revisions in one trial", (t) => {
    const fixture = makeFixture(t);
    const duplicate = readJson(fixture.resultPath);
    duplicate.repository_revision = "b".repeat(40);
    writeJson(join(dirname(fixture.resultPath), "duplicate.json"), duplicate);
    assertFailure(fixture.inspect(), /do not share one repository revision/i);
  });
});

test("allows equal timestamps and rejects completion before start", async (t) => {
  await t.test("equal", (t) => {
    const fixture = makeFixture(t);
    assert.deepEqual(fixture.inspect().failures, []);
  });
  await t.test("reversed", (t) => {
    const fixture = makeFixture(t);
    mutateJson(fixture.resultPath, (value) => { value.completed_at = "2026-08-28T23:59:59Z"; });
    assertFailure(fixture.inspect(), /completed_at.*earlier than started_at/i);
  });
});

test("requires exact filesystem/index parity for retained runs", async (t) => {
  await t.test("missing", (t) => {
    const fixture = makeFixture(t, { index: "# Results\n" });
    assertFailure(fixture.inspect(), /index.*missing.*fixture-run/i);
  });
  await t.test("stale", (t) => {
    const fixture = makeFixture(t, { index: `# Results\n\n- [Fixture](${run}/${trial}/README.md)\n- [Stale](ghost-run/trial-1/README.md)\n` });
    assertFailure(fixture.inspect(), /stale.*ghost-run/i);
  });
  await t.test("duplicate", (t) => {
    const fixture = makeFixture(t, { index: `# Results\n\n- [One](${run}/${trial}/README.md)\n- [Two](${run}/${trial}/README.md)\n` });
    assertFailure(fixture.inspect(), /duplicate.*fixture-run/i);
  });
});

test("treats omitted lifecycle as active and permits case-only validation", (t) => {
  const cases = [
    baseCase(),
    baseCase({ id: "draft-case", lifecycle_state: "draft", criteria: [] }),
    baseCase({ id: "deprecated-case", lifecycle_state: "deprecated", criteria: [] }),
    baseCase({ id: "retired-case", lifecycle_state: "retired", criteria: [] }),
  ];
  const root = mkdtempSync(join(tmpdir(), "arcforge-evaluation-case-only-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  write(join(root, "arcforge.catalog.yaml"), catalogFor(cases));
  writeJson(join(root, "backend-engineering-knowledge-base/rules/critical-rules.json"), {
    schema_version: "1.0",
    rules: [{ id: "ARC-CRIT-001" }],
  });
  writeJson(join(root, "evals/cases.json"), { schema_version: "1.0", suite: "fixture", cases });
  write(join(root, "evals/results/README.md"), "# Results\n");

  const result = inspectEvaluationIntegrity({ root, revisionResolver: () => undefined });
  assert.deepEqual(result.failures, []);
  assert.equal(result.summary.caseCount, 4);
  assert.equal(result.summary.activeCaseCount, 1);
  assert.equal(result.summary.resultCount, 0);
});

test("validates optional case-schema field types", (t) => {
  const fixture = makeFixture(t, { cases: [baseCase({ severity: "urgent" })] });
  assertFailure(fixture.inspect(), /severity is invalid/i);
});

test("the declarative result schema carries the required provenance and evidence shape", () => {
  const schema = JSON.parse(readFileSync(join(repositoryRoot, "evals/schema/results.schema.json"), "utf8"));
  assert.ok(schema.required.includes("prompt_sha256"));
  assert.ok(schema.required.includes("case_snapshot"));
  assert.equal(schema.properties.case_snapshot.additionalProperties, false);
  const outcome = schema.properties.criterion_outcomes.items;
  assert.equal(outcome.additionalProperties, false);
  assert.equal(outcome.properties.evidence.minItems, 1);
  assert.equal(outcome.properties.outcome.enum.includes("not-reviewed"), false);
});

test("canonical text hashing normalizes CRLF without appending a newline", () => {
  assert.equal(canonicalText("one\r\ntwo"), "one\ntwo");
  assert.equal(
    sha256Text("one\r\ntwo"),
    createHash("sha256").update("one\ntwo", "utf8").digest("hex"),
  );
});

test("the three retained runs preserve separate exact aggregates", () => {
  const result = inspectEvaluationIntegrity({ root: repositoryRoot });
  assert.equal(result.summary.caseCount, 81);
  assert.equal(result.summary.activeCaseCount, 81);
  assert.equal(result.summary.resultCount, 58);
  assert.equal(result.summary.completedResultCount, 58);
  assert.equal(result.summary.rawOutputCount, 58);
  assert.equal(result.summary.passCount, 49);
  assert.equal(result.summary.failCount, 9);
  assert.equal(result.summary.criterionOutcomeCount, 456);
  assert.deepEqual(result.failures, []);

  const countMarkdown = (path) => readdirSync(path, { withFileTypes: true }).reduce(
    (count, entry) => count + (entry.isDirectory()
      ? countMarkdown(join(path, entry.name))
      : Number(entry.isFile() && entry.name.endsWith(".md"))),
    0,
  );
  const readRun = (name) => readdirSync(
    join(repositoryRoot, "evals/results", name, "trial-1/results"),
  ).map((file) => JSON.parse(readFileSync(
    join(repositoryRoot, "evals/results", name, "trial-1/results", file),
    "utf8",
  )));

  const pilotName = "pilot-2026-08-27-codex-gpt-5.6-luna";
  const pilot = readRun(pilotName);
  assert.equal(pilot.length, 49);
  assert.equal(pilot.filter((entry) => entry.status === "pass").length, 45);
  assert.equal(pilot.filter((entry) => entry.status === "fail").length, 4);
  assert.equal(pilot.reduce((sum, entry) => sum + entry.criterion_outcomes.length, 0), 366);
  assert.equal(countMarkdown(join(repositoryRoot, "evals/results/raw", pilotName, "trial-1")), 49);

  const routingName = "routing-contracts-2026-08-29-codex-gpt-5.6-luna";
  const routing = readRun(routingName);
  assert.equal(routing.length, 5);
  assert.equal(routing.filter((entry) => entry.status === "pass").length, 1);
  assert.equal(routing.filter((entry) => entry.status === "fail").length, 4);
  assert.equal(routing.reduce((sum, entry) => sum + entry.criterion_outcomes.length, 0), 54);
  assert.equal(countMarkdown(join(repositoryRoot, "evals/results/raw", routingName, "trial-1")), 5);

  const modeName = "mode-contracts-2026-08-29-codex-gpt-5.6-luna";
  const mode = readRun(modeName);
  assert.equal(mode.length, 4);
  assert.equal(mode.filter((entry) => entry.status === "pass").length, 3);
  assert.equal(mode.filter((entry) => entry.status === "fail").length, 1);
  assert.equal(mode.reduce((sum, entry) => sum + entry.criterion_outcomes.length, 0), 36);
  assert.equal(countMarkdown(join(repositoryRoot, "evals/results/raw", modeName, "trial-1")), 4);
});
