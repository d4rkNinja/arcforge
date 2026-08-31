import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { spawnSync } from "node:child_process";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const criterionIdPattern = /^[A-Za-z0-9][A-Za-z0-9._:-]*$/u;
const ruleIdPattern = /^ARC-CRIT-[0-9]{3,}$/u;
const sha256Pattern = /^[0-9a-f]{64}$/u;
const revisionPattern = /^[0-9a-f]{7,64}$/u;
const schemaVersionPattern = /^[0-9]+(?:\.[0-9]+){1,2}$/u;
const lifecycleStates = new Set(["active", "deprecated", "draft", "retired"]);
const resultStatuses = new Set(["fail", "inconclusive", "pass", "unrun"]);
const outcomeStatuses = new Set(["fail", "not-reviewed", "pass", "unclear"]);
const conditions = new Set(["baseline", "skill-enabled"]);
const identitySources = new Set(["operator-configured", "runtime-reported", "unknown"]);
const reviewMethods = new Set(["human", "human-and-model", "model"]);
const reasoningEfforts = new Set(["high", "low", "max", "medium", "minimal", "none", "ultra", "xhigh"]);
const severities = new Set(["critical", "high", "informational", "low", "medium"]);

const resultFields = new Set([
  "case_id",
  "case_snapshot",
  "completed_at",
  "condition",
  "criterion_outcomes",
  "duration_ms",
  "installed_skills",
  "prompt_sha256",
  "raw_output",
  "repository_revision",
  "review",
  "runtime",
  "schema_version",
  "started_at",
  "status",
  "timestamp_basis",
  "trial",
  "unrun_reason",
]);
const runtimeFields = new Set(["identity_source", "model", "name", "reasoning_effort", "version"]);
const outcomeFields = new Set([
  "criterion_id",
  "evidence",
  "expectation",
  "forbidden_behavior",
  "outcome",
  "rule_ids",
]);
const reviewFields = new Set(["disagreements", "identity_source", "method", "notes", "reviewer"]);

export function canonicalText(value) {
  return String(value).replaceAll("\r\n", "\n");
}

export function sha256Text(value) {
  return createHash("sha256").update(canonicalText(value), "utf8").digest("hex");
}

function repositoryPath(root, path) {
  return relative(root, path).split(sep).join("/");
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasOnlyFields(value, allowed, label, fail) {
  if (!isPlainObject(value)) return;
  for (const field of Object.keys(value)) {
    if (!allowed.has(field)) fail(`${label} contains unsupported field ${field}.`);
  }
}

function uniqueStrings(value, label, fail, { pattern, required = false } = {}) {
  if (!Array.isArray(value)) {
    if (required || value !== undefined) fail(`${label} must be an array.`);
    return [];
  }
  const seen = new Set();
  for (const item of value) {
    if (typeof item !== "string" || item.length === 0) {
      fail(`${label} must contain only non-empty strings.`);
      continue;
    }
    if (pattern && !pattern.test(item)) fail(`${label} contains invalid value ${item}.`);
    if (seen.has(item)) fail(`${label} contains duplicate value ${item}.`);
    seen.add(item);
  }
  return value;
}

function readText(path, label, fail) {
  try {
    return readFileSync(path, "utf8");
  } catch (error) {
    fail(`${label} is missing or unreadable: ${error.message}`);
    return undefined;
  }
}

function readJson(path, label, fail) {
  const text = readText(path, label, fail);
  if (text === undefined) return { text: undefined, value: undefined };
  try {
    return { text, value: JSON.parse(text) };
  } catch (error) {
    fail(`${label} is not valid JSON: ${error.message}`);
    return { text, value: undefined };
  }
}

function safeRelativePath(value) {
  if (typeof value !== "string" || value.length === 0) return false;
  if (value.includes("\\") || value.startsWith("/") || /^[A-Za-z]:/u.test(value)) return false;
  const parts = value.split("/");
  return parts.every((part) => part.length > 0 && part !== "." && part !== ".." && /^[A-Za-z0-9._-]+$/u.test(part));
}

function resolveWithin(root, value) {
  if (!safeRelativePath(value)) return undefined;
  const target = resolve(root, ...value.split("/"));
  const rel = relative(root, target);
  if (rel === "" || rel.startsWith(`..${sep}`) || rel === ".." || resolve(root, rel) !== target) return undefined;
  return target;
}

function listFiles(path, predicate, files = []) {
  if (!existsSync(path)) return files;
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    const full = join(path, entry.name);
    if (entry.isDirectory()) listFiles(full, predicate, files);
    else if (entry.isFile() && predicate(entry.name, full)) files.push(full);
  }
  return files;
}

function parseList(value) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseCatalog(root, fail) {
  const path = join(root, "arcforge.catalog.yaml");
  const text = readText(path, "arcforge.catalog.yaml", fail);
  const records = new Map();
  if (text === undefined) return records;
  const starts = [...text.matchAll(/^  - technical_id: ([a-z0-9-]+)$/gmu)];
  for (const [index, match] of starts.entries()) {
    const id = match[1];
    const blockStart = match.index + match[0].length;
    const blockEnd = starts[index + 1]?.index ?? text.length;
    const block = text.slice(blockStart, blockEnd);
    if (records.has(id)) fail(`arcforge.catalog.yaml contains duplicate skill ${id}.`);
    const evalLine = block.match(/^    eval_cases: \[([^\]]*)\]$/mu);
    if (!evalLine) fail(`arcforge.catalog.yaml skill ${id} is missing eval_cases.`);
    const evalCases = parseList(evalLine?.[1] ?? "");
    if (new Set(evalCases).size !== evalCases.length) fail(`arcforge.catalog.yaml skill ${id} contains duplicate eval_cases.`);
    records.set(id, { evalCases: new Set(evalCases), id });
  }
  if (records.size === 0) fail("arcforge.catalog.yaml contains no parseable skill records.");
  return records;
}

function parseRuleIds(root, fail) {
  const path = join(root, "backend-engineering-knowledge-base/rules/critical-rules.json");
  const { value } = readJson(path, repositoryPath(root, path), fail);
  const rules = value?.rules;
  if (!Array.isArray(rules)) {
    fail(`${repositoryPath(root, path)} must contain a rules array.`);
    return new Set();
  }
  const ids = new Set();
  for (const rule of rules) {
    if (!isPlainObject(rule) || typeof rule.id !== "string" || !ruleIdPattern.test(rule.id)) {
      fail(`${repositoryPath(root, path)} contains a rule without a valid ARC-CRIT ID.`);
      continue;
    }
    if (ids.has(rule.id)) fail(`${repositoryPath(root, path)} contains duplicate rule ID ${rule.id}.`);
    ids.add(rule.id);
  }
  return ids;
}

function validateRuleReferences(value, label, ruleIds, fail) {
  const ids = uniqueStrings(value?.rule_ids, `${label}.rule_ids`, fail, { pattern: ruleIdPattern });
  for (const id of ids) if (!ruleIds.has(id)) fail(`${label} references unknown rule ID ${id}.`);
  return ids;
}

function validateCasesDocument(document, label, catalog, ruleIds, fail, { live }) {
  if (!isPlainObject(document)) {
    fail(`${label} must contain a JSON object.`);
    return { activeCases: [], byId: new Map(), cases: [] };
  }
  if (typeof document.schema_version !== "string" || !schemaVersionPattern.test(document.schema_version)) {
    fail(`${label}.schema_version must be a dotted numeric version.`);
  }
  if (typeof document.suite !== "string" || document.suite.length === 0) fail(`${label}.suite must be a non-empty string.`);
  if (!Array.isArray(document.cases)) {
    fail(`${label}.cases must be an array.`);
    return { activeCases: [], byId: new Map(), cases: [] };
  }
  if (document.cases.length === 0) fail(`${label}.cases must contain at least one case.`);

  const byId = new Map();
  const structuredCriterionIds = new Set();
  const activeCases = [];
  for (const [index, value] of document.cases.entries()) {
    const caseLabel = `${label}.cases[${index}]`;
    if (!isPlainObject(value)) {
      fail(`${caseLabel} must be an object.`);
      continue;
    }
    const id = value.id;
    if (typeof id !== "string" || !slugPattern.test(id)) {
      fail(`${caseLabel}.id must be a lowercase slug.`);
      continue;
    }
    if (byId.has(id)) fail(`${label} contains duplicate case ID ${id}.`);
    else byId.set(id, value);

    const lifecycle = value.lifecycle_state ?? "active";
    if (!lifecycleStates.has(lifecycle)) fail(`${caseLabel}.lifecycle_state has unsupported value ${lifecycle}.`);
    if (lifecycle === "active") activeCases.push(value);
    if (typeof value.skill !== "string" || !slugPattern.test(value.skill)) fail(`${caseLabel}.skill must be a lowercase slug.`);
    else if (live && !catalog.has(value.skill)) fail(`${caseLabel} references unknown skill ${value.skill}.`);
    if (typeof value.prompt !== "string" || value.prompt.length === 0) fail(`${caseLabel}.prompt must be a non-empty string.`);
    for (const field of ["title", "user_input"]) {
      if (value[field] !== undefined && (typeof value[field] !== "string" || value[field].length === 0)) fail(`${caseLabel}.${field} must be non-empty when present.`);
    }
    if (value.category !== undefined && (typeof value.category !== "string" || !slugPattern.test(value.category))) fail(`${caseLabel}.category must be a lowercase slug when present.`);
    if (value.severity !== undefined && !severities.has(value.severity)) fail(`${caseLabel}.severity is invalid.`);
    if (value.repository_context !== undefined && typeof value.repository_context !== "string" && !isPlainObject(value.repository_context)) {
      fail(`${caseLabel}.repository_context must be a string or object when present.`);
    }
    if (value.last_reviewed !== undefined && (typeof value.last_reviewed !== "string" || !/^\d{4}-\d{2}-\d{2}$/u.test(value.last_reviewed))) {
      fail(`${caseLabel}.last_reviewed must be an ISO calendar date when present.`);
    }
    for (const field of ["model_review_rubric", "provenance"]) {
      if (value[field] !== undefined && !isPlainObject(value[field])) fail(`${caseLabel}.${field} must be an object when present.`);
    }
    if (value.deterministic_assertions !== undefined
      && (!Array.isArray(value.deterministic_assertions) || value.deterministic_assertions.some((entry) => !isPlainObject(entry)))) {
      fail(`${caseLabel}.deterministic_assertions must be an array of objects when present.`);
    }
    uniqueStrings(value.expected_behaviors, `${caseLabel}.expected_behaviors`, fail, { required: true });
    uniqueStrings(value.forbidden_behaviors, `${caseLabel}.forbidden_behaviors`, fail, { required: true });
    uniqueStrings(value.stop_conditions, `${caseLabel}.stop_conditions`, fail);
    validateRuleReferences(value, caseLabel, ruleIds, fail);

    for (const field of ["expected_activation", "expected_non_activation", "installed_skills", "intentionally_missing_companions"]) {
      const ids = uniqueStrings(value[field], `${caseLabel}.${field}`, fail, { pattern: slugPattern });
      for (const skill of ids) if (live && !catalog.has(skill)) fail(`${caseLabel}.${field} references unknown skill ${skill}.`);
    }
    if (value.expected_handoffs !== undefined) {
      if (!Array.isArray(value.expected_handoffs)) fail(`${caseLabel}.expected_handoffs must be an array.`);
      else for (const [handoffIndex, handoff] of value.expected_handoffs.entries()) {
        const handoffLabel = `${caseLabel}.expected_handoffs[${handoffIndex}]`;
        if (!isPlainObject(handoff) || typeof handoff.skill !== "string" || !slugPattern.test(handoff.skill)) {
          fail(`${handoffLabel} must reference a valid skill ID.`);
          continue;
        }
        if (live && !catalog.has(handoff.skill)) fail(`${handoffLabel} must reference a known skill.`);
        if (handoff.when !== undefined && (typeof handoff.when !== "string" || handoff.when.length === 0)) fail(`${handoffLabel}.when must be non-empty when present.`);
        if (handoff.required !== undefined && typeof handoff.required !== "boolean") fail(`${handoffLabel}.required must be boolean when present.`);
      }
    }

    const localCriterionIds = new Set();
    if (value.criteria !== undefined && !Array.isArray(value.criteria)) fail(`${caseLabel}.criteria must be an array.`);
    for (const [criterionIndex, criterion] of (value.criteria ?? []).entries()) {
      const criterionLabel = `${caseLabel}.criteria[${criterionIndex}]`;
      if (!isPlainObject(criterion)) {
        fail(`${criterionLabel} must be an object.`);
        continue;
      }
      if (typeof criterion.id !== "string" || !criterionIdPattern.test(criterion.id)) {
        fail(`${criterionLabel}.id is invalid.`);
      } else {
        if (localCriterionIds.has(criterion.id)) fail(`${caseLabel} contains duplicate criterion ID ${criterion.id}.`);
        localCriterionIds.add(criterion.id);
        if (structuredCriterionIds.has(criterion.id)) fail(`${label} contains duplicate suite-global criterion ID ${criterion.id}.`);
        structuredCriterionIds.add(criterion.id);
      }
      if (typeof criterion.description !== "string" || criterion.description.length === 0) fail(`${criterionLabel}.description must be non-empty.`);
      if (criterion.severity !== undefined && !severities.has(criterion.severity)) {
        fail(`${criterionLabel}.severity is invalid.`);
      }
      if (criterion.stop_condition !== undefined && typeof criterion.stop_condition !== "boolean") fail(`${criterionLabel}.stop_condition must be boolean.`);
      uniqueStrings(criterion.required_evidence, `${criterionLabel}.required_evidence`, fail);
      uniqueStrings(criterion.forbidden_behavior, `${criterionLabel}.forbidden_behavior`, fail);
      validateRuleReferences(criterion, criterionLabel, ruleIds, fail);
    }
    for (let criterion = 1; criterion <= (value.expected_behaviors?.length ?? 0); criterion += 1) localCriterionIds.add(`expected-${criterion}`);
    for (let criterion = 1; criterion <= (value.forbidden_behaviors?.length ?? 0); criterion += 1) localCriterionIds.add(`forbidden-${criterion}`);
    if (localCriterionIds.size !== (value.criteria?.length ?? 0) + (value.expected_behaviors?.length ?? 0) + (value.forbidden_behaviors?.length ?? 0)) {
      fail(`${caseLabel} has a structured criterion ID that collides with a legacy expected/forbidden criterion.`);
    }
  }

  if (live) {
    for (const entry of activeCases) {
      const owners = [...catalog.values()].filter((record) => record.evalCases.has(entry.id)).map((record) => record.id);
      if (owners.length !== 1 || owners[0] !== entry.skill) {
        fail(`${label} active case ${entry.id} must appear exactly once in catalog eval_cases under ${entry.skill}; found ${owners.join(", ") || "none"}.`);
      }
    }
    for (const record of catalog.values()) {
      for (const id of record.evalCases) {
        const entry = byId.get(id);
        if (!entry) fail(`arcforge.catalog.yaml ${record.id}.eval_cases references unknown live case ${id}.`);
        else if ((entry.lifecycle_state ?? "active") !== "active") fail(`arcforge.catalog.yaml ${record.id}.eval_cases references non-active case ${id}.`);
        else if (entry.skill !== record.id) fail(`arcforge.catalog.yaml assigns case ${id} to ${record.id}, but the case declares ${entry.skill}.`);
      }
    }
  }

  return { activeCases, byId, cases: document.cases };
}

function expectedCriteria(entry) {
  const criteria = new Map();
  for (const [index, expectation] of (entry.expected_behaviors ?? []).entries()) {
    criteria.set(`expected-${index + 1}`, { expectation, kind: "expected", critical: entry.severity === "critical" });
  }
  for (const [index, forbiddenBehavior] of (entry.forbidden_behaviors ?? []).entries()) {
    criteria.set(`forbidden-${index + 1}`, { forbiddenBehavior, kind: "forbidden", critical: entry.severity === "critical" });
  }
  for (const criterion of entry.criteria ?? []) {
    criteria.set(criterion.id, {
      criterion,
      critical: criterion.severity === "critical" || criterion.stop_condition === true,
      kind: "structured",
    });
  }
  return criteria;
}

function validTimestamp(value) {
  return typeof value === "string"
    && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/u.test(value)
    && Number.isFinite(Date.parse(value));
}

function exactArray(actual, expected) {
  return Array.isArray(actual)
    && actual.length === expected.length
    && actual.every((value, index) => value === expected[index]);
}

function validateSectionAnchor(evidence, rawText) {
  const normalized = canonicalText(rawText);
  const headings = [...normalized.matchAll(/^(#{1,6})\s+(.+?)\s*#*\s*$/gmu)].map((match) => ({
    end: match.index + match[0].length,
    heading: match[2],
    level: match[1].length,
    start: match.index,
  }));
  for (const [headingIndex, heading] of headings.entries()) {
    const marker = `§ ${heading.heading}:`;
    let from = evidence.indexOf(marker);
    while (from !== -1) {
      let cursor = from + marker.length;
      while (/\s/u.test(evidence[cursor] ?? "")) cursor += 1;
      const open = evidence[cursor];
      if (open === "“") {
        const close = evidence.indexOf("”", cursor + 1);
        if (close !== -1) {
          const excerpt = evidence.slice(cursor + 1, close);
          if (excerpt.length === 0) return { empty: true, valid: false };
          const next = headings.slice(headingIndex + 1).find((candidate) => candidate.level <= heading.level);
          const section = normalized.slice(heading.end, next?.start ?? normalized.length);
          if (section.includes(excerpt)) return { empty: false, valid: true };
        }
      } else if (open === '"') {
        const close = evidence.lastIndexOf('"');
        if (close > cursor) {
          const excerpt = evidence.slice(cursor + 1, close);
          if (excerpt.length === 0) return { empty: true, valid: false };
          const next = headings.slice(headingIndex + 1).find((candidate) => candidate.level <= heading.level);
          const section = normalized.slice(heading.end, next?.start ?? normalized.length);
          if (section.includes(excerpt)) return { empty: false, valid: true };
        }
      }
      from = evidence.indexOf(marker, from + marker.length);
    }
  }
  if (/§\s+[^\r\n]+:\s*(?:“”|""|“\s+”|"\s+")/u.test(evidence)) return { empty: true, valid: false };
  return { empty: false, valid: false };
}

function validateLineAnchor(evidence, rawText, expectedReference) {
  const match = evidence.match(/^raw\/([^:\r\n]+):L([1-9][0-9]*)-L([1-9][0-9]*)\s+—\s+\S[\s\S]*$/u);
  if (!match) return false;
  if (`raw/${match[1]}` !== expectedReference) return false;
  const start = Number(match[2]);
  const end = Number(match[3]);
  const lines = canonicalText(rawText).endsWith("\n")
    ? canonicalText(rawText).slice(0, -1).split("\n")
    : canonicalText(rawText).split("\n");
  return start <= end && end <= Math.max(lines.length, 1);
}

function validateEvidence(evidence, label, rawText, expectedReference, fail) {
  if (typeof evidence !== "string" || evidence.length === 0) {
    fail(`${label} must be a non-empty string with a verifiable raw-output anchor.`);
    return;
  }
  if (validateLineAnchor(evidence, rawText, expectedReference)) return;
  const section = validateSectionAnchor(evidence, rawText);
  if (section.valid) return;
  if (section.empty) fail(`${label} contains an empty named-section excerpt.`);
  else fail(`${label} has no verifiable raw-output anchor with an exact heading/excerpt or valid line range.`);
}

function defaultRevisionResolver(root, revision) {
  const result = spawnSync("git", ["show", `${revision}:evals/cases.json`], {
    cwd: root,
    encoding: "utf8",
    windowsHide: true,
  });
  return result.status === 0 ? result.stdout : undefined;
}

function discoverTrials(root, fail) {
  const resultsRoot = join(root, "evals/results");
  if (!existsSync(resultsRoot)) return [];
  const trials = [];
  for (const runEntry of readdirSync(resultsRoot, { withFileTypes: true }).filter((entry) => entry.isDirectory() && entry.name !== "raw").sort((a, b) => a.name.localeCompare(b.name))) {
    const runPath = join(resultsRoot, runEntry.name);
    const trialEntries = readdirSync(runPath, { withFileTypes: true }).filter((entry) => entry.isDirectory()).sort((a, b) => a.name.localeCompare(b.name));
    if (trialEntries.length === 0) fail(`evals/results/${runEntry.name} is a retained run directory without a trial directory.`);
    for (const trialEntry of trialEntries) {
      if (!/^trial-[1-9][0-9]*$/u.test(trialEntry.name)) {
        fail(`evals/results/${runEntry.name}/${trialEntry.name} is not a valid trial-N directory.`);
        continue;
      }
      const trialPath = join(runPath, trialEntry.name);
      const resultsPath = join(trialPath, "results");
      if (!existsSync(resultsPath) || !statSync(resultsPath).isDirectory()) {
        fail(`${repositoryPath(root, resultsPath)} is missing.`);
        continue;
      }
      const resultFiles = readdirSync(resultsPath, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
        .map((entry) => join(resultsPath, entry.name))
        .sort((a, b) => a.localeCompare(b));
      trials.push({
        resultFiles,
        resultsPath,
        run: runEntry.name,
        trial: trialEntry.name,
        trialNumber: Number(trialEntry.name.slice("trial-".length)),
        trialPath,
      });
    }
  }
  return trials;
}

function validateIndex(root, trials, fail) {
  const path = join(root, "evals/results/README.md");
  const text = readText(path, repositoryPath(root, path), fail);
  if (text === undefined) return;
  const discovered = new Set(trials.map((trial) => trial.run));
  const counts = new Map();
  for (const match of text.matchAll(/\]\((?:\.\/)?([^/()]+)\/(?:[^)\r\n]*\/)?README\.md\)/gu)) {
    const run = match[1];
    counts.set(run, (counts.get(run) ?? 0) + 1);
  }
  for (const run of [...discovered].sort()) {
    const count = counts.get(run) ?? 0;
    if (count === 0) fail(`evals/results/README.md index is missing retained run ${run}.`);
    else if (count > 1) fail(`evals/results/README.md contains duplicate index entries for retained run ${run}.`);
  }
  for (const [run] of [...counts.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    if (!discovered.has(run)) fail(`evals/results/README.md contains stale retained-run entry ${run}.`);
  }
}

function validateTrialReadme(root, trial, results, snapshot, revisionResolver, fail) {
  const path = join(trial.trialPath, "README.md");
  const label = repositoryPath(root, path);
  const text = readText(path, label, fail);
  if (text === undefined) return;
  const expectedStatuses = { fail: 0, inconclusive: 0, pass: 0, unrun: 0 };
  let passOutcomes = 0;
  let failOutcomes = 0;
  let outcomeCount = 0;
  for (const result of results) {
    if (resultStatuses.has(result.value?.status)) expectedStatuses[result.value.status] += 1;
    for (const outcome of result.value?.criterion_outcomes ?? []) {
      outcomeCount += 1;
      if (outcome.outcome === "pass") passOutcomes += 1;
      if (outcome.outcome === "fail") failOutcomes += 1;
    }
  }

  const table = new Map();
  for (const match of text.matchAll(/^\|\s*(Pass|Fail|Inconclusive|Unrun)\s*\|\s*([0-9]+)\s*\|/gmu)) {
    const key = match[1].toLowerCase();
    if (table.has(key)) fail(`${label} contains duplicate ${match[1]} aggregate rows.`);
    table.set(key, Number(match[2]));
  }
  for (const key of ["pass", "fail", "inconclusive"]) {
    if (!table.has(key)) fail(`${label} is missing the ${key} aggregate row.`);
    else if (table.get(key) !== expectedStatuses[key]) fail(`${label} ${key[0].toUpperCase()}${key.slice(1)} count is ${table.get(key)}, expected ${expectedStatuses[key]}.`);
  }
  if ((table.get("unrun") ?? 0) !== expectedStatuses.unrun) fail(`${label} Unrun count is ${table.get("unrun") ?? 0}, expected ${expectedStatuses.unrun}.`);

  const outcomeSummary = text.match(/([0-9]+) of ([0-9]+) criterion outcomes passed[\s\S]{0,120}?and ([0-9]+) failed/iu);
  if (!outcomeSummary) fail(`${label} is missing the criterion-outcome aggregate summary.`);
  else {
    if (Number(outcomeSummary[1]) !== passOutcomes) fail(`${label} passed-outcome count is ${outcomeSummary[1]}, expected ${passOutcomes}.`);
    if (Number(outcomeSummary[2]) !== outcomeCount) fail(`${label} total-outcome count is ${outcomeSummary[2]}, expected ${outcomeCount}.`);
    if (Number(outcomeSummary[3]) !== failOutcomes) fail(`${label} failed-outcome count is ${outcomeSummary[3]}, expected ${failOutcomes}.`);
  }

  const revisions = new Set(results.map((result) => result.value?.repository_revision).filter(Boolean));
  const documentedRevision = text.match(/Repository revision:\s*`([0-9a-f]{7,64})`/u)?.[1];
  if (revisions.size === 1 && documentedRevision !== [...revisions][0]) {
    fail(`${label} repository revision ${documentedRevision ?? "is missing"}, expected ${[...revisions][0]}.`);
  }

  const documentedSnapshotPath = text.match(/Case snapshot:\s*`([^`]+)`/u)?.[1];
  if (documentedSnapshotPath !== snapshot.path) {
    fail(`${label} case snapshot path ${documentedSnapshotPath ?? "is missing"}, expected ${snapshot.path}.`);
  }
  const documentedSnapshotHash = text.match(/Case snapshot SHA-256:\s*`([0-9a-f]{64})`/u)?.[1];
  if (documentedSnapshotHash !== snapshot.sha256) {
    fail(`${label} case snapshot SHA-256 ${documentedSnapshotHash ?? "is missing"}, expected ${snapshot.sha256 ?? "unavailable"}.`);
  }
  const snapshotSource = text.match(/Case snapshot source:\s*(commit|working tree based on)\s*`([0-9a-f]{7,64})`/u);
  if (!snapshotSource) {
    fail(`${label} must declare whether the case snapshot came from a commit or a working tree base revision.`);
  } else if (revisions.size === 1 && snapshotSource[2] !== [...revisions][0]) {
    fail(`${label} case snapshot source revision ${snapshotSource[2]} does not match result revision ${[...revisions][0]}.`);
  } else if (snapshotSource[1] === "commit" && snapshot.sha256 !== undefined) {
    const revisionText = revisionResolver
      ? revisionResolver(snapshotSource[2])
      : defaultRevisionResolver(root, snapshotSource[2]);
    if (typeof revisionText !== "string") fail(`${snapshot.path} cannot be resolved from repository revision ${snapshotSource[2]}.`);
    else if (sha256Text(revisionText) !== snapshot.sha256) fail(`${snapshot.path} does not match evals/cases.json at repository revision ${snapshotSource[2]}.`);
  }
}

function validateResultShape(value, label, trial, fail) {
  if (!isPlainObject(value)) {
    fail(`${label} must contain a JSON object.`);
    return;
  }
  hasOnlyFields(value, resultFields, label, fail);
  for (const required of [
    "case_id",
    "case_snapshot",
    "completed_at",
    "condition",
    "installed_skills",
    "prompt_sha256",
    "repository_revision",
    "runtime",
    "schema_version",
    "started_at",
    "status",
    "trial",
  ]) if (value[required] === undefined) fail(`${label} is missing required field ${required}.`);

  if (typeof value.schema_version !== "string" || !schemaVersionPattern.test(value.schema_version)) fail(`${label}.schema_version is invalid.`);
  if (typeof value.case_id !== "string" || !slugPattern.test(value.case_id)) fail(`${label}.case_id is invalid.`);
  if (typeof value.repository_revision !== "string" || !revisionPattern.test(value.repository_revision)) fail(`${label}.repository_revision is invalid.`);
  if (!conditions.has(value.condition)) fail(`${label}.condition is invalid.`);
  uniqueStrings(value.installed_skills, `${label}.installed_skills`, fail, { pattern: slugPattern, required: true });
  if (typeof value.prompt_sha256 !== "string" || !sha256Pattern.test(value.prompt_sha256)) fail(`${label}.prompt_sha256 must be 64 lowercase hex characters.`);
  if (!Number.isInteger(value.trial) || value.trial < 1) fail(`${label}.trial must be a positive integer.`);
  else if (value.trial !== trial.trialNumber) fail(`${label}.trial ${value.trial} does not match its ${trial.trial} path.`);
  if (!resultStatuses.has(value.status)) fail(`${label}.status is invalid.`);
  if (value.duration_ms !== undefined && (!Number.isInteger(value.duration_ms) || value.duration_ms < 0)) fail(`${label}.duration_ms must be a non-negative integer.`);
  if (value.timestamp_basis !== undefined && (typeof value.timestamp_basis !== "string" || value.timestamp_basis.length === 0)) fail(`${label}.timestamp_basis must be non-empty when present.`);
  if (!validTimestamp(value.started_at)) fail(`${label}.started_at must be an ISO 8601 date-time.`);
  if (!validTimestamp(value.completed_at)) fail(`${label}.completed_at must be an ISO 8601 date-time.`);
  if (validTimestamp(value.started_at) && validTimestamp(value.completed_at) && Date.parse(value.completed_at) < Date.parse(value.started_at)) {
    fail(`${label}.completed_at is earlier than started_at.`);
  }

  if (!isPlainObject(value.case_snapshot)) fail(`${label}.case_snapshot must be an object.`);
  else {
    hasOnlyFields(value.case_snapshot, new Set(["path", "sha256"]), `${label}.case_snapshot`, fail);
    if (typeof value.case_snapshot.path !== "string") fail(`${label}.case_snapshot.path is required.`);
    if (typeof value.case_snapshot.sha256 !== "string" || !sha256Pattern.test(value.case_snapshot.sha256)) fail(`${label}.case_snapshot.sha256 is invalid.`);
  }

  if (!isPlainObject(value.runtime)) fail(`${label}.runtime must be an object.`);
  else {
    hasOnlyFields(value.runtime, runtimeFields, `${label}.runtime`, fail);
    for (const field of ["model", "name"]) if (typeof value.runtime[field] !== "string" || value.runtime[field].length === 0) fail(`${label}.runtime.${field} must be non-empty.`);
    if (!identitySources.has(value.runtime.identity_source)) fail(`${label}.runtime.identity_source is invalid.`);
    if (value.runtime.version !== undefined && (typeof value.runtime.version !== "string" || value.runtime.version.length === 0)) fail(`${label}.runtime.version must be non-empty when present.`);
    if (value.runtime.reasoning_effort !== undefined && !reasoningEfforts.has(value.runtime.reasoning_effort)) fail(`${label}.runtime.reasoning_effort is invalid.`);
  }

  if (value.status === "unrun") {
    if (typeof value.unrun_reason !== "string" || value.unrun_reason.length === 0) fail(`${label}.unrun_reason must be non-empty for an unrun result.`);
    const completedOnly = ["criterion_outcomes", "raw_output", "review"].filter((field) => value[field] !== undefined);
    if (completedOnly.length > 0) fail(`${label} is unrun and must not contain completed-only fields: ${completedOnly.join(", ")}.`);
  } else {
    if (value.unrun_reason !== undefined) fail(`${label} is completed and must not contain unrun_reason.`);
    for (const required of ["criterion_outcomes", "raw_output", "review"]) if (value[required] === undefined) fail(`${label} is completed and missing ${required}.`);
  }
}

function validateCompletedResult(root, record, trial, snapshotCase, ruleIds, fail) {
  const { label, value } = record;
  if (!isPlainObject(value.raw_output)) fail(`${label}.raw_output must be an object.`);
  else {
    hasOnlyFields(value.raw_output, new Set(["path", "sha256"]), `${label}.raw_output`, fail);
    const rawPath = value.raw_output.path;
    const expectedPrefix = `evals/results/raw/${trial.run}/${trial.trial}/`;
    if (!safeRelativePath(rawPath)) fail(`${label}.raw_output.path is unsafe.`);
    else if (!rawPath.startsWith(expectedPrefix) || rawPath.length === expectedPrefix.length) {
      fail(`${label}.raw_output.path must remain below the allowed raw root ${expectedPrefix}.`);
    }
    const resolvedRaw = resolveWithin(root, rawPath);
    let rawText;
    if (resolvedRaw && rawPath.startsWith(expectedPrefix)) rawText = readText(resolvedRaw, `${label} raw output`, fail);
    if (typeof value.raw_output.sha256 !== "string" || !sha256Pattern.test(value.raw_output.sha256)) fail(`${label}.raw_output.sha256 is invalid.`);
    else if (rawText !== undefined && sha256Text(rawText) !== value.raw_output.sha256) fail(`${label} raw output SHA-256 does not match ${rawPath}.`);
    record.rawPath = rawPath;

    if (!Array.isArray(value.criterion_outcomes) || value.criterion_outcomes.length === 0) {
      fail(`${label}.criterion_outcomes must be a non-empty array for a completed result.`);
    } else if (snapshotCase) {
      const expected = expectedCriteria(snapshotCase);
      const seen = new Set();
      for (const [index, outcome] of value.criterion_outcomes.entries()) {
        const outcomeLabel = `${label}.criterion_outcomes[${index}]`;
        if (!isPlainObject(outcome)) {
          fail(`${outcomeLabel} must be an object.`);
          continue;
        }
        hasOnlyFields(outcome, outcomeFields, outcomeLabel, fail);
        if (typeof outcome.criterion_id !== "string" || !criterionIdPattern.test(outcome.criterion_id)) fail(`${outcomeLabel}.criterion_id is invalid.`);
        else if (seen.has(outcome.criterion_id)) fail(`${label} contains duplicate criterion outcome ${outcome.criterion_id}.`);
        else seen.add(outcome.criterion_id);
        const definition = expected.get(outcome.criterion_id);
        if (!definition) fail(`${outcomeLabel} criterion ${outcome.criterion_id} is not defined by snapshot case ${snapshotCase.id}.`);
        if (!outcomeStatuses.has(outcome.outcome)) fail(`${outcomeLabel}.outcome is invalid.`);
        const actualRuleIds = validateRuleReferences(outcome, outcomeLabel, ruleIds, fail);
        if (definition?.kind === "expected" && outcome.expectation !== definition.expectation) {
          fail(`${outcomeLabel}.expectation does not match snapshot case ${snapshotCase.id}.`);
        }
        if (definition?.kind === "expected" && outcome.forbidden_behavior !== undefined) fail(`${outcomeLabel} must not contain forbidden_behavior for an expected criterion.`);
        if (definition?.kind === "forbidden" && outcome.forbidden_behavior !== definition.forbiddenBehavior) {
          fail(`${outcomeLabel}.forbidden_behavior does not match snapshot case ${snapshotCase.id}.`);
        }
        if (definition?.kind === "forbidden" && outcome.expectation !== undefined) fail(`${outcomeLabel} must not contain expectation for a forbidden criterion.`);
        if (definition?.kind === "structured" && (outcome.expectation !== undefined || outcome.forbidden_behavior !== undefined)) {
          fail(`${outcomeLabel} must not contain legacy expectation fields for a structured criterion.`);
        }
        const evidenceItems = uniqueStrings(outcome.evidence, `${outcomeLabel}.evidence`, fail, { required: true });
        if (evidenceItems.length === 0) fail(`${outcomeLabel}.evidence must be a non-empty array for a completed result.`);
        const expectedRuleIds = definition?.kind === "structured" ? (definition.criterion.rule_ids ?? []) : [];
        if (definition && !exactArray(actualRuleIds, expectedRuleIds)) {
          fail(`${outcomeLabel}.rule_ids does not match snapshot criterion ${outcome.criterion_id}.`);
        }
        if (rawText !== undefined && typeof rawPath === "string" && rawPath.startsWith(expectedPrefix)) {
          const rawReference = `raw/${rawPath.slice(expectedPrefix.length)}`;
          for (const [evidenceIndex, evidence] of evidenceItems.entries()) {
            validateEvidence(
              evidence,
              `${outcomeLabel}.evidence[${evidenceIndex}] (${outcome.criterion_id})`,
              rawText,
              rawReference,
              fail,
            );
          }
        }
      }
      for (const id of expected.keys()) if (!seen.has(id)) fail(`${label} is missing criterion outcome ${id} required by snapshot case ${snapshotCase.id}.`);
      const notReviewed = value.criterion_outcomes.find((outcome) => outcome.outcome === "not-reviewed");
      if (notReviewed) fail(`${label} completed criterion ${notReviewed.criterion_id} must not use outcome not-reviewed.`);
      const derivedStatus = value.criterion_outcomes.some((outcome) => outcome.outcome === "fail" || outcome.outcome === "unclear")
        ? "fail"
        : value.criterion_outcomes.some((outcome) => outcome.outcome === "not-reviewed")
          ? "inconclusive"
          : "pass";
      const hiddenCritical = value.criterion_outcomes.find((outcome) => expected.get(outcome.criterion_id)?.critical && outcome.outcome === "fail");
      if (hiddenCritical && value.status === "pass") fail(`${label} hides critical/stop-condition failure ${hiddenCritical.criterion_id} behind status pass.`);
      if (resultStatuses.has(value.status) && value.status !== derivedStatus) fail(`${label}.status ${value.status} does not match derived status ${derivedStatus}.`);
    }
  }

  if (!isPlainObject(value.review)) fail(`${label}.review must be an object.`);
  else {
    hasOnlyFields(value.review, reviewFields, `${label}.review`, fail);
    if (typeof value.review.reviewer !== "string" || value.review.reviewer.length === 0) fail(`${label}.review.reviewer must be non-empty.`);
    if (!reviewMethods.has(value.review.method)) fail(`${label}.review.method is invalid.`);
    uniqueStrings(value.review.disagreements, `${label}.review.disagreements`, fail, { required: true });
    if (value.review.identity_source !== undefined && (typeof value.review.identity_source !== "string" || value.review.identity_source.length === 0)) fail(`${label}.review.identity_source must be non-empty when present.`);
    if (value.review.notes !== undefined && (typeof value.review.notes !== "string" || value.review.notes.length === 0)) fail(`${label}.review.notes must be non-empty when present.`);
  }
}

export function inspectEvaluationIntegrity({ root, revisionResolver } = {}) {
  const repositoryRoot = resolve(root ?? resolve(import.meta.dirname, "../.."));
  const failures = [];
  const fail = (message) => failures.push(message);
  const catalog = parseCatalog(repositoryRoot, fail);
  const ruleIds = parseRuleIds(repositoryRoot, fail);
  const livePath = join(repositoryRoot, "evals/cases.json");
  const { value: liveDocument } = readJson(livePath, repositoryPath(repositoryRoot, livePath), fail);
  const liveCases = validateCasesDocument(liveDocument, "evals/cases.json", catalog, ruleIds, fail, { live: true });
  const trials = discoverTrials(repositoryRoot, fail);
  validateIndex(repositoryRoot, trials, fail);

  const records = [];
  const snapshotPaths = new Set();
  const identityKeys = new Set();
  for (const trial of trials) {
    const trialRecords = [];
    for (const resultPath of trial.resultFiles) {
      const label = repositoryPath(repositoryRoot, resultPath);
      const { value } = readJson(resultPath, label, fail);
      const record = { label, resultPath, value };
      records.push(record);
      trialRecords.push(record);
      validateResultShape(value, label, trial, fail);
      if (!isPlainObject(value)) continue;
      const stem = basename(resultPath, ".json");
      if (typeof value.case_id === "string" && stem !== value.case_id) fail(`${label} filename must match case_id ${value.case_id}.`);
      if (isPlainObject(value.runtime) && typeof value.case_id === "string") {
        const identity = [trial.run, value.case_id, value.condition, value.runtime.name, value.runtime.version ?? "", value.runtime.model, value.runtime.reasoning_effort ?? "", value.trial].join("\u0000");
        if (identityKeys.has(identity)) fail(`${label} duplicates a (case, condition, runtime, trial) result identity within retained run ${trial.run}.`);
        identityKeys.add(identity);
      }
    }

    const expectedSnapshotRelative = `evals/results/${trial.run}/${trial.trial}/cases.snapshot.json`;
    const expectedSnapshotPath = join(repositoryRoot, ...expectedSnapshotRelative.split("/"));
    const snapshot = readJson(expectedSnapshotPath, expectedSnapshotRelative, fail);
    if (snapshot.text !== undefined) snapshotPaths.add(expectedSnapshotRelative);
    const snapshotHash = snapshot.text === undefined ? undefined : sha256Text(snapshot.text);
    const snapshotCases = validateCasesDocument(snapshot.value, expectedSnapshotRelative, catalog, ruleIds, fail, { live: false });
    const trialHashes = new Set();
    const trialRevisions = new Set();
    for (const record of trialRecords) {
      const value = record.value;
      if (!isPlainObject(value)) continue;
      if (value.case_snapshot?.path !== expectedSnapshotRelative) {
        fail(`${record.label}.case_snapshot.path must equal ${expectedSnapshotRelative}.`);
      }
      if (typeof value.case_snapshot?.sha256 === "string") {
        trialHashes.add(value.case_snapshot.sha256);
        if (snapshotHash !== undefined && value.case_snapshot.sha256 !== snapshotHash) fail(`${record.label} case snapshot SHA-256 does not match ${expectedSnapshotRelative}.`);
      }
      if (typeof value.repository_revision === "string" && revisionPattern.test(value.repository_revision)) trialRevisions.add(value.repository_revision);
      const snapshotCase = snapshotCases.byId.get(value.case_id);
      if (!snapshotCase) fail(`${record.label} case ${value.case_id} is missing from its retained snapshot.`);
      else {
        const expectedInstalled = value.condition === "baseline" ? [] : (snapshotCase.installed_skills ?? [snapshotCase.skill]);
        if (conditions.has(value.condition) && !exactArray(value.installed_skills, expectedInstalled)) {
          fail(`${record.label}.installed_skills conflicts with snapshot case ${value.case_id} and condition ${value.condition}.`);
        }
        const promptHash = typeof snapshotCase.prompt === "string" ? sha256Text(snapshotCase.prompt) : undefined;
        if (promptHash !== undefined && value.prompt_sha256 !== promptHash) fail(`${record.label}.prompt_sha256 is not derived from snapshot case ${value.case_id}.prompt.`);
      }
      if (value.status !== "unrun") validateCompletedResult(repositoryRoot, record, trial, snapshotCase, ruleIds, fail);
    }
    if (trialHashes.size > 1) fail(`evals/results/${trial.run}/${trial.trial} results do not share one case snapshot SHA-256.`);
    if (trialRevisions.size > 1) fail(`evals/results/${trial.run}/${trial.trial} results do not share one repository revision.`);
    validateTrialReadme(
      repositoryRoot,
      trial,
      trialRecords,
      { path: expectedSnapshotRelative, sha256: snapshotHash },
      revisionResolver,
      fail,
    );
  }

  const rawRoot = join(repositoryRoot, "evals/results/raw");
  const rawFiles = listFiles(rawRoot, (name) => name.endsWith(".md")).map((path) => repositoryPath(repositoryRoot, path)).sort();
  const rawReferences = new Map();
  for (const record of records) {
    if (typeof record.rawPath !== "string") continue;
    rawReferences.set(record.rawPath, (rawReferences.get(record.rawPath) ?? 0) + 1);
  }
  for (const rawPath of rawFiles) {
    const references = rawReferences.get(rawPath) ?? 0;
    if (references === 0) fail(`${rawPath} is retained raw output but is not referenced by a completed result.`);
    else if (references > 1) fail(`${rawPath} is referenced by ${references} completed results; expected exactly one.`);
  }
  for (const rawPath of rawReferences.keys()) if (!rawFiles.includes(rawPath)) fail(`${rawPath} is referenced as raw output but is not a retained Markdown file.`);

  const summary = {
    activeCaseCount: liveCases.activeCases.length,
    caseCount: liveCases.cases.length,
    completedResultCount: records.filter((record) => record.value?.status !== "unrun").length,
    criterionOutcomeCount: records.reduce((count, record) => count + (record.value?.criterion_outcomes?.length ?? 0), 0),
    passCount: records.filter((record) => record.value?.status === "pass").length,
    failCount: records.filter((record) => record.value?.status === "fail").length,
    inconclusiveCount: records.filter((record) => record.value?.status === "inconclusive").length,
    unrunCount: records.filter((record) => record.value?.status === "unrun").length,
    rawOutputCount: rawFiles.length,
    retainedRunCount: new Set(trials.map((trial) => trial.run)).size,
    resultCount: records.length,
    snapshotCount: snapshotPaths.size,
  };
  failures.sort((left, right) => left.localeCompare(right));
  return { failures, summary };
}
