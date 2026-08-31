import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import test from "node:test";

const repositoryRoot = resolve(import.meta.dirname, "../..");

test("skills.sh manifest uses the published schema and groups every portable skill exactly once", async () => {
  const manifestPath = join(repositoryRoot, "skills.sh.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));

  assert.equal(manifest.$schema, "https://skills.sh/schemas/skills.sh.schema.json");
  assert.equal(manifest.notGrouped, "bottom");
  assert.ok(Array.isArray(manifest.groupings) && manifest.groupings.length > 0);

  const grouped = [];
  const titles = new Set();
  for (const grouping of manifest.groupings) {
    assert.equal(typeof grouping.title, "string");
    assert.ok(grouping.title.trim().length > 0);
    assert.ok(!titles.has(grouping.title), `duplicate Skills.sh grouping title: ${grouping.title}`);
    titles.add(grouping.title);
    assert.equal(typeof grouping.description, "string");
    assert.ok(grouping.description.trim().length > 0);
    assert.ok(Array.isArray(grouping.skills) && grouping.skills.length > 0);
    grouped.push(...grouping.skills);
  }

  assert.equal(new Set(grouped).size, grouped.length, "each skill must appear in exactly one Skills.sh grouping");

  const skillsRoot = join(repositoryRoot, "skills");
  const entries = await readdir(skillsRoot, { withFileTypes: true });
  const portableSkills = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    try {
      await readFile(join(skillsRoot, entry.name, "SKILL.md"), "utf8");
      portableSkills.push(entry.name);
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
  }

  assert.deepEqual([...grouped].sort(), portableSkills.sort());
});
