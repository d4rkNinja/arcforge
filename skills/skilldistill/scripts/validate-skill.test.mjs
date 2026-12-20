import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const validator = fileURLToPath(new URL('./validate-skill.mjs', import.meta.url));
const temporaryRoot = process.platform === 'darwin' ? '/private/tmp' : tmpdir();
const fixture = t => {
  const root = mkdtempSync(join(temporaryRoot, 'skilldistill-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const skill = join(root, 'example-skill');
  mkdirSync(join(skill, 'references'), { recursive: true });
  writeFileSync(join(skill, 'SKILL.md'), `---\nname: example-skill\ndescription: "Use when testing a valid portable skill."\n---\n\n# Example\n\nRead [details](references/details.md#details).\n\n## Output Contract\n\nReturn results.\n\n## Stop Conditions\n\nStop on missing evidence.\n`);
  writeFileSync(join(skill, 'references', 'details.md'), '# Details\n\nUseful details.\n');
  return skill;
};
const run = skill => spawnSync(process.execPath, [validator, skill, '--json'], { encoding: 'utf8' });
const result = skill => JSON.parse(run(skill).stdout);

test('valid skill passes with file inventory and checks', t => {
  const skill = fixture(t);
  const child = run(skill);
  const output = JSON.parse(child.stdout);
  assert.equal(child.status, 0);
  assert.equal(output.valid, true);
  assert.equal(output.skill, 'example-skill');
  assert.equal(output.files, 2);
  assert.deepEqual(output.errors, []);
  assert(output.checks.some(check => check.id === 'activation'));
});

test('invalid frontmatter name and directory mismatch fail', t => {
  const skill = fixture(t);
  const file = join(skill, 'SKILL.md');
  writeFileSync(file, '---\nname: Wrong_Name\ndescription: Does not start with activation.\n---\n# Bad\n## Output Contract\n## Stop Conditions\n');
  const output = result(skill);
  assert.equal(output.valid, false);
  assert(output.errors.some(error => error.startsWith('name-syntax:')));
  assert(output.errors.some(error => error.startsWith('name-directory:')));
  assert(output.errors.some(error => error.startsWith('activation:')));
});

test('escaping and missing local links fail', t => {
  const skill = fixture(t);
  writeFileSync(join(skill, 'SKILL.md'), `---\nname: example-skill\ndescription: "Use when testing links."\n---\n# Example\n[escape](../../outside.md) and [missing](references/missing.md).\n## Output Contract\n## Stop Conditions\n`);
  const output = result(skill);
  assert.equal(output.valid, false);
  assert(output.errors.filter(error => error.startsWith('local-link:')).length >= 2);
});

test('missing anchors and required headings fail', t => {
  const skill = fixture(t);
  writeFileSync(join(skill, 'SKILL.md'), `---\nname: example-skill\ndescription: "Use when testing anchors."\n---\n# Example\n[bad](references/details.md#absent).\n`);
  const output = result(skill);
  assert.equal(output.valid, false);
  assert(output.errors.some(error => error.startsWith('anchor:')));
  assert.equal(output.errors.filter(error => error.startsWith('required-heading:')).length, 2);
});

test('symlink escaping the package fails', t => {
  const skill = fixture(t);
  symlinkSync(dirname(skill), join(skill, 'outside'), 'dir');
  const output = result(skill);
  assert.equal(output.valid, false);
  assert(output.errors.some(error => error.startsWith('symlink-scope:')));
});

test('nonportable absolute paths fail', t => {
  const skill = fixture(t);
  writeFileSync(join(skill, 'SKILL.md'), `---\nname: example-skill\ndescription: "Use when testing absolute paths."\n---\n# Example\n[private](/Users/example/private.md).\n## Output Contract\n## Stop Conditions\n`);
  const output = result(skill);
  assert.equal(output.valid, false);
  assert(output.errors.some(error => error.startsWith('portable-link:')));
});

test('malformed URI encoding fails without crashing', t => {
  const skill = fixture(t);
  writeFileSync(join(skill, 'SKILL.md'), `---\nname: example-skill\ndescription: "Use when testing malformed links."\n---\n# Example\n[bad](references/%E0%A4%A.md).\n## Output Contract\n## Stop Conditions\n`);
  const child = run(skill);
  assert.equal(child.status, 1);
  assert.equal(JSON.parse(child.stdout).valid, false);
  assert(JSON.parse(child.stdout).errors.some(error => error.startsWith('portable-link:')));
});

test('missing entrypoint exits invalid rather than crashing', t => {
  const root = mkdtempSync(join(temporaryRoot, 'skilldistill-empty-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const child = run(root);
  assert.equal(child.status, 1);
  assert.equal(JSON.parse(child.stdout).valid, false);
});
