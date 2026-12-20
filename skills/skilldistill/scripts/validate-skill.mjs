#!/usr/bin/env node
import { lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { basename, join, posix, relative, resolve, sep } from 'node:path';

const args = process.argv.slice(2);
const json = args.includes('--json');
const paths = args.filter(arg => arg !== '--json');
if (paths.length !== 1 || args.some(arg => arg.startsWith('--') && arg !== '--json')) {
  console.error('Usage: node validate-skill.mjs <skill-directory> [--json]');
  process.exit(2);
}

const errors = [];
const warnings = [];
const checks = [];
const check = (condition, id, message) => {
  if (condition) checks.push({ id, status: 'pass' });
  else {
    checks.push({ id, status: 'fail' });
    errors.push(`${id}: ${message}`);
  }
};
const inside = (root, target) => target === root || target.startsWith(root + sep);
const read = file => readFileSync(file, 'utf8');
const anchors = file => new Set([...read(file).matchAll(/^#{1,6} (.+)$|\bid="([^"]+)"/gm)]
  .map(([, title, id]) => id ?? title.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-')));

let root;
try {
  root = realpathSync(resolve(paths[0]));
  const stat = lstatSync(root);
  if (!stat.isDirectory()) throw new Error('not a directory');
} catch {
  check(false, 'root', 'Skill path must be an accessible directory.');
}

if (root) {
  const primaryPath = join(root, 'SKILL.md');
  let primary = '';
  try {
    const stat = lstatSync(primaryPath);
    if (!stat.isFile() || stat.isSymbolicLink()) throw new Error('not a regular file');
    primary = read(primaryPath);
    check(true, 'entrypoint');
  } catch {
    check(false, 'entrypoint', 'SKILL.md must be a regular file in the skill directory.');
  }

  if (primary) {
    const match = /^---\nname: ([^\n]+)\ndescription: ([^\n]+)\n---\n/.exec(primary);
    check(Boolean(match), 'frontmatter', 'Use only portable name and description scalar fields in that order.');
    if (match) {
      const name = match[1].trim();
      const rawDescription = match[2].trim();
      let description = rawDescription;
      if (rawDescription.startsWith('"')) {
        try { description = JSON.parse(rawDescription); } catch {
          check(false, 'description-yaml', 'Quoted description must be valid JSON-compatible YAML.');
        }
      }
      check(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) && name.length <= 64, 'name-syntax', 'Name must be lowercase-hyphenated and at most 64 characters.');
      check(name === basename(root), 'name-directory', 'Frontmatter name must match the skill directory.');
      check(typeof description === 'string' && description.startsWith('Use when ') && description.length <= 1024,
        'activation', 'Description must start with "Use when " and be at most 1024 characters.');
      check(!/^---[\s\S]*?^(?:license|metadata|allowed-tools|compatibility):/m.test(primary.slice(0, primary.indexOf('\n---\n', 4))),
        'portable-fields', 'Keep runtime-specific fields outside portable SKILL.md frontmatter.');
    }
    const lines = primary.split('\n');
    check(lines.length <= 501, 'line-limit', 'SKILL.md must be at most 500 lines.');
    if (lines.length > 400) warnings.push(`SKILL.md has ${lines.length - 1} lines; consider moving detail into references.`);
    for (const heading of ['Output Contract', 'Stop Conditions']) {
      check(lines.includes(`## ${heading}`), 'required-heading', `Missing exact heading: ## ${heading}`);
    }
  }

  const files = [];
  const visited = new Set();
  const walk = directory => {
    const realDirectory = realpathSync(directory);
    if (visited.has(realDirectory)) return;
    visited.add(realDirectory);
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      const stat = lstatSync(path);
      if (stat.isSymbolicLink()) {
        let target;
        try { target = realpathSync(path); } catch {
          errors.push(`symlink: Broken link ${relative(root, path)}`);
          continue;
        }
        check(inside(root, target), 'symlink-scope', `Link escapes the skill directory: ${relative(root, path)}`);
        if (inside(root, target) && stat.isDirectory()) walk(path);
      } else if (stat.isDirectory()) walk(path);
      else if (stat.isFile()) files.push(path);
    }
  };
  try { walk(root); check(true, 'inventory'); } catch (error) {
    check(false, 'inventory', `Unable to inventory files: ${error.message}`);
  }

  const pathsSet = new Set(files.map(file => relative(root, file).split(sep).join('/')));
  const markdown = files.filter(file => file.endsWith('.md'));
  for (const file of markdown) {
    const rel = relative(root, file).split(sep).join('/');
    const prose = read(file).replace(/^```[^\n]*\n[\s\S]*?^```[ \t]*$/gm, '');
    for (const [, bracket, bare] of prose.matchAll(/\]\((?:<([^>]+)>|([^\s)]+))\)/g)) {
      const target = bracket ?? bare;
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target)) continue;
      const [pathPart, id] = target.split('#');
      if (!pathPart && !id) continue;
      let decoded;
      try { decoded = decodeURIComponent(pathPart); } catch {
        check(false, 'portable-link', `${rel} has malformed URI encoding in ${target}`);
        continue;
      }
      if (decoded.startsWith('/') || /^[A-Za-z]:/.test(decoded)) {
        check(false, 'portable-link', `${rel} uses nonportable absolute link ${target}`);
        continue;
      }
      const resolvedRel = posix.normalize(posix.join(posix.dirname(rel), decoded));
      const valid = resolvedRel !== '..' && !resolvedRel.startsWith('../') &&
        (pathsSet.has(resolvedRel) || files.some(f => relative(root, f).split(sep).join('/').startsWith(resolvedRel + '/')));
      check(valid, 'local-link', `${rel} has missing or escaping target ${target}`);
      if (valid && id && resolvedRel.endsWith('.md')) {
        const linkedFile = join(root, ...resolvedRel.split('/'));
        let anchorFound = false;
        try { anchorFound = anchors(linkedFile).has(decodeURIComponent(id)); } catch {
          check(false, 'anchor', `${rel} has malformed anchor encoding in ${target}`);
          continue;
        }
        check(anchorFound, 'anchor', `${rel} links to missing anchor ${target}`);
      }
    }
  }

  const openai = join(root, 'agents', 'openai.yaml');
  if (pathsSet.has('agents/openai.yaml')) {
    const content = read(openai);
    for (const key of ['display_name', 'short_description', 'default_prompt']) {
      check(new RegExp(`^  ${key}: ".+"$`, 'm').test(content), 'runtime-metadata', `agents/openai.yaml needs quoted ${key}.`);
    }
  }

  const bytes = files.reduce((sum, file) => sum + lstatSync(file).size, 0);
  const result = {
    valid: errors.length === 0,
    skill: basename(root),
    files: files.length,
    bytes,
    checks,
    warnings,
    errors,
  };
  if (json) console.log(JSON.stringify(result, null, 2));
  else {
    for (const warning of warnings) console.log(`WARN ${warning}`);
    for (const error of errors) console.log(`FAIL ${error}`);
    console.log(`${result.valid ? 'PASS' : 'FAIL'} ${result.skill}: ${files.length} files, ${bytes} bytes, ${checks.length} checks`);
  }
  process.exitCode = result.valid ? 0 : 1;
}

if (!root) {
  const result = { valid: false, files: 0, bytes: 0, checks, warnings, errors };
  if (json) console.log(JSON.stringify(result, null, 2));
  else for (const error of errors) console.log(`FAIL ${error}`);
  process.exitCode = 1;
}
