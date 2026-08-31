import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

export const ALLOWED_COMPANION_TYPES = new Set([
  "required",
  "recommended",
  "handoff",
  "optional-depth",
]);

const MAP_BACKED_SKILLS = new Set(["using-forge", "think-forge"]);

function canonicalText(value) {
  return value.replaceAll("\r\n", "\n");
}

function parseQuoted(value, context) {
  if (!/^"(?:[^"\\]|\\.)*"$/.test(value)) {
    throw new Error(`${context} must be a double-quoted scalar.`);
  }
  try {
    return JSON.parse(value);
  } catch (error) {
    throw new Error(`${context} has invalid quoted syntax: ${error.message}`);
  }
}

function parseInlineArray(value, context) {
  if (!value.startsWith("[") || !value.endsWith("]")) {
    throw new Error(`${context} must be an inline array.`);
  }
  const body = value.slice(1, -1).trim();
  if (!body) return [];
  return body.split(",").map((item) => {
    const normalized = item.trim();
    if (!normalized || /[\[\]{}]/.test(normalized)) {
      throw new Error(`${context} contains unsupported value ${JSON.stringify(normalized)}.`);
    }
    return normalized;
  });
}

function parseNumberArray(value, context) {
  return parseInlineArray(value, context).map((item) => {
    const number = Number(item);
    if (!Number.isInteger(number)) throw new Error(`${context} contains non-integer ${item}.`);
    return number;
  });
}

function parseInlinePaths(value, context) {
  if (!value.startsWith("{") || !value.endsWith("}")) {
    throw new Error(`${context} must be an inline object.`);
  }
  const result = {};
  for (const item of value.slice(1, -1).split(",")) {
    const match = item.trim().match(/^([a-z]+): ([A-Za-z0-9_./-]+)$/);
    if (!match) throw new Error(`${context} contains unsupported entry ${JSON.stringify(item.trim())}.`);
    if (result[match[1]]) throw new Error(`${context} repeats ${match[1]}.`);
    result[match[1]] = match[2];
  }
  if (!result.skill) throw new Error(`${context} must include skill.`);
  return result;
}

export function parseInlineCompanion(value, context = "companion") {
  const quoted = '"(?:[^"\\\\]|\\\\.)*"';
  const pattern = new RegExp(
    `^\\{type: ([a-z-]+), skill: ([a-z0-9-]+), when: (${quoted}), transfers: (${quoted}), missing: (${quoted})\\}$`,
  );
  const match = value.match(pattern);
  if (!match) throw new Error(`${context} uses unsupported or ambiguous inline syntax.`);
  return {
    type: match[1],
    skill: match[2],
    when: parseQuoted(match[3], `${context}.when`),
    transfers: parseQuoted(match[4], `${context}.transfers`),
    missing: parseQuoted(match[5], `${context}.missing`),
  };
}

function uniqueValue(lines, prefix, context) {
  const matches = lines.filter((line) => line.startsWith(prefix));
  if (matches.length !== 1) throw new Error(`${context} must contain exactly one ${prefix.trim()}.`);
  return matches[0].slice(prefix.length);
}

export function parseCatalog(text) {
  const lines = canonicalText(text).split("\n");
  const starts = [];
  for (let index = 0; index < lines.length; index += 1) {
    if (lines[index].startsWith("  - technical_id: ")) starts.push(index);
  }
  if (starts.length === 0) throw new Error("Catalog contains no skill records.");

  return starts.map((start, recordIndex) => {
    const end = starts[recordIndex + 1] ?? lines.length;
    const block = lines.slice(start, end);
    const id = uniqueValue(block, "  - technical_id: ", `catalog record ${recordIndex + 1}`);
    if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`Catalog technical_id ${JSON.stringify(id)} is invalid.`);
    const context = `catalog ${id}`;
    const companionHeader = block.indexOf("    companions:");
    if (companionHeader < 0) throw new Error(`${context} is missing companions.`);
    const companions = [];
    let cursor = companionHeader + 1;
    while (cursor < block.length && block[cursor].startsWith("      - ")) {
      companions.push(parseInlineCompanion(block[cursor].slice(8), `${context} companion ${companions.length + 1}`));
      cursor += 1;
    }
    if (companions.length === 0) throw new Error(`${context} has no companion rows.`);
    if (cursor < block.length && block[cursor].startsWith("      ")) {
      throw new Error(`${context} contains an unparsed companion line: ${block[cursor].trim()}`);
    }

    return {
      id,
      displayName: parseQuoted(uniqueValue(block, "    display_name: ", context), `${context}.display_name`),
      domain: parseQuoted(uniqueValue(block, "    domain: ", context), `${context}.domain`),
      routingDescription: parseQuoted(
        uniqueValue(block, "    routing_description: ", context),
        `${context}.routing_description`,
      ),
      positiveTriggers: parseInlineArray(
        uniqueValue(block, "    positive_triggers: ", context),
        `${context}.positive_triggers`,
      ),
      negativeTriggers: parseInlineArray(
        uniqueValue(block, "    negative_triggers: ", context),
        `${context}.negative_triggers`,
      ),
      ownerPapers: parseNumberArray(uniqueValue(block, "    owner_papers: ", context), `${context}.owner_papers`),
      companions,
      installGroups: parseInlineArray(
        uniqueValue(block, "    install_groups: ", context),
        `${context}.install_groups`,
      ),
      paths: parseInlinePaths(uniqueValue(block, "    paths: ", context), `${context}.paths`),
      evalCases: parseInlineArray(uniqueValue(block, "    eval_cases: ", context), `${context}.eval_cases`),
    };
  });
}

export function parseFrontmatter(text, context = "SKILL.md") {
  const normalized = canonicalText(text);
  if (!normalized.startsWith("---\n")) throw new Error(`${context} must start with a frontmatter delimiter.`);
  const end = normalized.indexOf("\n---\n", 4);
  if (end < 0) throw new Error(`${context} is missing the closing frontmatter delimiter.`);
  const values = {};
  for (const line of normalized.slice(4, end).split("\n")) {
    if (!line.trim()) throw new Error(`${context} frontmatter contains a blank line.`);
    const match = line.match(/^([a-z_]+): (.+)$/);
    if (!match) throw new Error(`${context} frontmatter contains unsupported syntax: ${line}`);
    if (!new Set(["name", "description"]).has(match[1])) {
      throw new Error(`${context} frontmatter contains unsupported field ${match[1]}.`);
    }
    if (Object.hasOwn(values, match[1])) throw new Error(`${context} repeats frontmatter field ${match[1]}.`);
    values[match[1]] = match[1] === "description"
      ? parseQuoted(match[2], `${context}.description`)
      : match[2];
  }
  if (!values.name || !values.description) throw new Error(`${context} frontmatter requires name and description.`);
  return values;
}

function normalizeTableType(value) {
  return value.toLowerCase().replaceAll(" ", "-");
}

export function parsePrimaryCompanions(text, context = "SKILL.md") {
  const lines = canonicalText(text).split("\n");
  const heading = lines.indexOf("## Companion Skills and Standalone Safety");
  if (heading < 0) throw new Error(`${context} is missing the companion heading.`);
  const header = lines.indexOf("| Type | When | Companion | Missing companion behavior |", heading + 1);
  if (header < 0 || lines[header + 1] !== "|---|---|---|---|") {
    throw new Error(`${context} has an unsupported companion-table header.`);
  }
  const rows = [];
  for (let index = header + 2; index < lines.length && lines[index].startsWith("|"); index += 1) {
    const match = lines[index].match(/^\| \*\*(Required|Recommended|Handoff|Optional depth)\*\* \| (.+) \| `([a-z0-9-]+)` \| (.+) \|$/);
    if (!match) throw new Error(`${context} has an unsupported companion row at line ${index + 1}.`);
    rows.push({
      type: normalizeTableType(match[1]),
      skill: match[3],
      when: match[2].trim(),
      missing: match[4].trim(),
    });
  }
  if (rows.length === 0) throw new Error(`${context} has no companion rows.`);
  return rows;
}

function mapField(block, label, context) {
  const prefix = `- **${label}:** `;
  const lines = block.filter((line) => line.startsWith(prefix));
  if (lines.length !== 1) throw new Error(`${context} must contain exactly one ${label} field.`);
  return lines[0].slice(prefix.length);
}

export function parseRoutingMap(text, context = "routing map") {
  const normalized = canonicalText(text);
  const headings = [...normalized.matchAll(/^### `([a-z0-9-]+)` — (.+)$/gm)];
  if (headings.length === 0) throw new Error(`${context} contains no skill records.`);
  return headings.map((heading, index) => {
    const start = heading.index + heading[0].length + 1;
    const nextHeading = headings[index + 1]?.index ?? normalized.indexOf("\n## Installation groups", start);
    const end = nextHeading < 0 ? normalized.length : nextHeading;
    const block = normalized.slice(start, end).split("\n");
    const id = heading[1];
    const companionText = mapField(block, "Companions", `${context} ${id}`).replace(/\.$/, "");
    const companions = companionText.split(" · ").map((entry, companionIndex) => {
      const match = entry.match(/^(required|recommended|handoff|optional-depth) `([a-z0-9-]+)` when (.+)$/);
      if (!match) throw new Error(`${context} ${id} companion ${companionIndex + 1} uses unsupported syntax.`);
      return { type: match[1], skill: match[2], when: match[3] };
    });
    return {
      id,
      displayName: heading[2],
      domain: mapField(block, "Owns", `${context} ${id}`).replace(/\.$/, ""),
      positiveTriggers: mapField(block, "Route here when", `${context} ${id}`).replace(/\.$/, "").split(", "),
      negativeTriggers: mapField(block, "Do not route here for", `${context} ${id}`).replace(/\.$/, "").split("; "),
      companions,
    };
  });
}

function pairKey(row) {
  return `${row.type}:${row.skill}`;
}

function duplicatePairs(rows) {
  const seen = new Set();
  const duplicates = new Set();
  for (const row of rows) {
    const key = pairKey(row);
    if (seen.has(key)) duplicates.add(key);
    seen.add(key);
  }
  return [...duplicates].sort();
}

export function compareCompanionSets(expected, actual, context, { compareWhen = false } = {}) {
  const expectedKeys = new Set(expected.map(pairKey));
  const actualKeys = new Set(actual.map(pairKey));
  const expectedByKey = new Map(expected.map((row) => [pairKey(row), row]));
  const actualByKey = new Map(actual.map((row) => [pairKey(row), row]));
  const failures = [];
  for (const key of [...expectedKeys].sort()) {
    if (!actualKeys.has(key)) failures.push(`${context} is missing ${key}.`);
  }
  for (const key of [...actualKeys].sort()) {
    if (!expectedKeys.has(key)) failures.push(`${context} has extra ${key}.`);
  }
  if (compareWhen) {
    for (const key of [...expectedKeys].filter((item) => actualKeys.has(item)).sort()) {
      const expectedWhen = expectedByKey.get(key).when.trim();
      const actualWhen = actualByKey.get(key).when.trim();
      if (actualWhen !== expectedWhen) {
        failures.push(`${context} ${key} condition differs from catalog: expected "${expectedWhen}"; received "${actualWhen}".`);
      }
    }
  }
  return failures;
}

export function validateCompanionRows(rows, knownSkills, context, { catalog = false, projection = false } = {}) {
  const failures = [];
  for (const duplicate of duplicatePairs(rows)) failures.push(`${context} repeats ${duplicate}.`);
  for (const row of rows) {
    if (!ALLOWED_COMPANION_TYPES.has(row.type)) failures.push(`${context} has invalid type ${row.type}.`);
    if (!knownSkills.has(row.skill)) failures.push(`${context} references unknown skill ${row.skill}.`);
    if (!row.when?.trim()) failures.push(`${context} ${pairKey(row)} has blank when.`);
    if (!row.missing?.trim() && !catalog && !projection) failures.push(`${context} ${pairKey(row)} has blank missing behavior.`);
    if (catalog) {
      if (!row.transfers?.trim()) failures.push(`${context} ${pairKey(row)} has blank transfers.`);
      if (!row.missing?.trim()) failures.push(`${context} ${pairKey(row)} has blank missing behavior.`);
    }
  }
  return failures;
}

function sameList(expected, actual) {
  return JSON.stringify(expected) === JSON.stringify(actual);
}

export function validateRecordProjection(catalogRecord, mapRecord, primaryRows, knownSkills) {
  const failures = [];
  const context = `skill ${catalogRecord.id}`;
  failures.push(...validateCompanionRows(catalogRecord.companions, knownSkills, `${context} catalog`, { catalog: true }));
  if (!mapRecord) return [...failures, `${context} is missing from the routing map.`];
  if (mapRecord.displayName !== catalogRecord.displayName) failures.push(`${context} map display name differs from catalog.`);
  if (mapRecord.domain !== catalogRecord.domain) failures.push(`${context} map domain differs from catalog.`);
  if (!sameList(mapRecord.positiveTriggers, catalogRecord.positiveTriggers)) failures.push(`${context} map positive triggers differ from catalog.`);
  if (!sameList(mapRecord.negativeTriggers, catalogRecord.negativeTriggers)) failures.push(`${context} map negative triggers differ from catalog.`);
  failures.push(...validateCompanionRows(mapRecord.companions, knownSkills, `${context} map`, { projection: true }));
  failures.push(...compareCompanionSets(
    catalogRecord.companions,
    mapRecord.companions,
    `${context} map`,
    { compareWhen: true },
  ));

  if (primaryRows) {
    failures.push(...validateCompanionRows(primaryRows, knownSkills, `${context} primary`));
    failures.push(...compareCompanionSets(catalogRecord.companions, primaryRows, `${context} primary`));
    if (catalogRecord.id === "migration-evolution") {
      for (const row of primaryRows.filter((item) => /paper 047/i.test(item.when))) {
        if (row.skill !== "async-messaging") {
          failures.push(`${context} primary misroutes paper 047 to ${row.skill}; expected async-messaging.`);
        }
      }
    }
  }
  return failures;
}

export function inspectCatalogContracts({ root }) {
  const failures = [];
  let records;
  let usingMapText;
  let thinkMapText;
  let mapRecords;
  try {
    records = parseCatalog(readFileSync(join(root, "arcforge.catalog.yaml"), "utf8"));
    usingMapText = readFileSync(join(root, "skills/using-forge/references/routing-map.md"), "utf8");
    thinkMapText = readFileSync(join(root, "skills/think-forge/references/routing-map.md"), "utf8");
    if (canonicalText(usingMapText) !== canonicalText(thinkMapText)) {
      failures.push("The using-forge and think-forge routing maps are not byte-equivalent after newline normalization.");
    }
    mapRecords = parseRoutingMap(usingMapText);
  } catch (error) {
    return { failures: [error.message], summary: { catalogRecords: 0, catalogCompanions: 0, primaryTables: 0 } };
  }

  const ids = records.map((record) => record.id);
  const knownSkills = new Set(ids);
  if (knownSkills.size !== ids.length) failures.push("Catalog technical IDs are not unique.");
  const mapById = new Map(mapRecords.map((record) => [record.id, record]));
  if (mapById.size !== mapRecords.length) failures.push("Routing-map technical IDs are not unique.");
  for (const id of mapById.keys()) {
    if (!knownSkills.has(id)) failures.push(`Routing map contains unknown skill ${id}.`);
  }

  let primaryTables = 0;
  for (const record of records) {
    const skillPath = resolve(root, record.paths.skill);
    if (!existsSync(skillPath)) {
      failures.push(`Catalog skill ${record.id} points to missing path ${record.paths.skill}.`);
      continue;
    }
    for (const [kind, path] of Object.entries(record.paths)) {
      if (!existsSync(resolve(root, path))) failures.push(`Catalog skill ${record.id} ${kind} path is missing: ${path}.`);
    }
    let primaryRows;
    try {
      const skillText = readFileSync(skillPath, "utf8");
      const frontmatter = parseFrontmatter(skillText, record.paths.skill);
      if (frontmatter.name !== record.id) failures.push(`${record.paths.skill} frontmatter name differs from catalog.`);
      if (frontmatter.description !== record.routingDescription) {
        failures.push(`${record.paths.skill} frontmatter description differs from catalog routing_description.`);
      }
      if (!MAP_BACKED_SKILLS.has(record.id)) {
        primaryRows = parsePrimaryCompanions(skillText, record.paths.skill);
        primaryTables += 1;
      }
    } catch (error) {
      failures.push(error.message);
    }
    failures.push(...validateRecordProjection(record, mapById.get(record.id), primaryRows, knownSkills));
  }

  let cases;
  try {
    cases = JSON.parse(readFileSync(join(root, "evals/cases.json"), "utf8")).cases;
    if (!Array.isArray(cases)) throw new Error("evals/cases.json cases must be an array.");
  } catch (error) {
    failures.push(`Evaluation case registry cannot be parsed: ${error.message}`);
    cases = [];
  }
  const casesBySkill = new Map(records.map((record) => [record.id, []]));
  for (const item of cases) {
    if (!casesBySkill.has(item.skill)) failures.push(`Evaluation case ${item.id} references unknown owning skill ${item.skill}.`);
    else casesBySkill.get(item.skill).push(item.id);
  }
  for (const record of records) {
    const expected = [...record.evalCases].sort();
    const actual = [...(casesBySkill.get(record.id) ?? [])].sort();
    if (!sameList(expected, actual)) failures.push(`Catalog skill ${record.id} eval_cases do not exactly cover the live registry.`);
  }

  return {
    failures,
    summary: {
      catalogRecords: records.length,
      catalogCompanions: records.reduce((sum, record) => sum + record.companions.length, 0),
      primaryTables,
      mapBackedSkills: MAP_BACKED_SKILLS.size,
    },
  };
}
