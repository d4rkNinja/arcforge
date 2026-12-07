import { spawnSync } from 'node:child_process';
import { lstatSync, readdirSync } from 'node:fs';
import { basename, dirname, posix, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { auditRoot, boundedRead, cli, digest, json, redact, relativePath, scoped } from './common.mjs';

const owners = {
  '.claude': 'Claude Code', '.codex': 'Codex', '.factory': 'Factory Droid', '.cursor': 'Cursor',
  '.gemini': 'Gemini CLI', '.github': 'GitHub Copilot', '.opencode': 'OpenCode',
  '.windsurf': 'Windsurf', '.cline': 'Cline', '.clinerules': 'Cline', '.roo': 'Roo Code',
  '.agents': 'Portable', '.agent': 'Portable',
};
const excluded = new Set(['.git', '.arcforge', 'node_modules', 'vendor', 'dist', 'build', '.next',
  'coverage', 'backups', 'reports', '.venv', '__pycache__', 'target', 'eval-results']);
const excludedName = name => excluded.has(name.toLowerCase())
  || /(?:^\.env(?:\.|$)|(?:^|[._-])(?:secret|secrets|credential|credentials)(?:[._-]|$)|\.(?:bak|pem|pfx|key)$)/i.test(name);
const instruction = /^(?:AGENTS(?:\.override)?|CLAUDE(?:\.local)?|GEMINI|AGENT)\.md$/;
const configuration = /^(?:\.mcp\.json|mcp\.json|mcp_settings\.json|opencode\.jsonc?|\.roo\.mcp\.json|\.roomodes)$/;
const textType = /\.(?:md|mdc|txt)$/i;
const activeContainers = /^(?:rules(?:-[\w-]+)?|agents|droids|commands|hooks|memories|agent-memory(?:-local)?|workflows|instructions|prompts|tools)$/;
const arcforgeSkills = new Set(['system-architecture', 'backend-engineering', 'security-engineering', 'ai-engineering',
  'production-engineering', 'engineering-review', 'context-doctor']);
export function isArcForgePath(path) {
  const parts = path.split('/').map(part => part.toLowerCase());
  return parts.some((part, i) => part === 'skills' && arcforgeSkills.has(parts[i + 1]));
}

export function classify(path) {
  const parts = path.split('/');
  const name = parts.at(-1);
  const ownerAt = parts.findLastIndex(part => Object.hasOwn(owners, part));
  const owner = owners[parts[ownerAt]];
  const skillAt = parts.lastIndexOf('skills', parts.length - 3);
  const skill = skillAt >= 0 && (skillAt === 0 || owners[parts[skillAt - 1]])
    ? parts.slice(0, skillAt + 2).join('/') : undefined;
  const layer = ownerAt >= 0 ? parts[ownerAt + 1] : null;
  const prefix = ownerAt > 0 ? parts.slice(0, ownerAt).join('/') : '.';
  const file = (type, candidateHarness, inferredActivation, scope = prefix) =>
    ({ type, candidateHarness, inferredActivation, scope, ...(skill ? { skill } : {}) });
  if (skill && parts.length === skillAt + 3 && name === 'SKILL.md') return file('Skill', owner ?? 'Portable', 'On-demand candidate');
  if (instruction.test(name)) return file('Instruction', name.startsWith('CLAUDE') ? 'Claude Code' : name === 'GEMINI.md' ? 'Gemini CLI' : 'Portable',
    parts.length === 1 ? 'Root instruction candidate' : 'Scoped instruction candidate', posix.dirname(path));
  if (skill && parts.length > skillAt + 3 && /^(references|examples|assets|scripts|agents)$/.test(parts[skillAt + 2])) {
    const type = { scripts: 'Script', agents: 'Configuration' }[parts[skillAt + 2]] ?? 'Reference';
    return file(type, owner ?? 'Portable', 'Optional skill resource');
  }
  if (/^MEMORY\.md$/i.test(name) || /^(?:memories|agent-memory(?:-local)?)$/.test(layer ?? '')) return file('Memory', owner ?? 'Unknown', 'Retrieval candidate');
  if (name === 'copilot-instructions.md' && layer === name) return file('Instruction', 'GitHub Copilot', 'Root instruction candidate', prefix);
  if (name === '.clinerules' || /^\.(?:cursorrules|windsurfrules|roorules(?:-[\w-]+)?)$/.test(name)) {
    return file('Rule', { '.clinerules': 'Cline', '.cursorrules': 'Cursor', '.windsurfrules': 'Windsurf' }[name] ?? 'Roo Code', 'Legacy rule candidate', posix.dirname(path));
  }
  if (configuration.test(name) || (owner && /^(?:settings(?:\.local)?\.json|config\.toml|hooks\.json|permissions\.json|modes\.yaml)$/.test(name))) {
    return file('Configuration', owner ?? 'Unknown', 'Configuration candidate');
  }
  if (owner && activeContainers.test(layer ?? '') && /\.(?:md|mdc|txt|jsonc?|ya?ml|toml|py|[cm]?js|sh|ps1)$/i.test(name)) {
    return file(/^rules|^instructions/.test(layer) ? 'Rule' : /^(agents|droids)$/.test(layer) ? 'Agent' : layer === 'hooks' ? 'Hook' : 'Workflow',
      owner, 'Runtime-specific candidate');
  }
}

function trustedGit(root) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^GIT_/i.test(key)));
  Object.assign(env, { GIT_OPTIONAL_LOCKS: '0', GIT_TERMINAL_PROMPT: '0', GIT_NO_LAZY_FETCH: '1', GIT_LITERAL_PATHSPECS: '1' });
  const git = (...args) => {
    const r = spawnSync('git', ['-c', 'core.fsmonitor=false', '-c', 'core.quotePath=false', ...args],
      { cwd: root, env, encoding: 'utf8', timeout: 2500, maxBuffer: 8 * 1024 * 1024, windowsHide: true });
    return r.status === 0 ? r.stdout : null;
  };
  if (git('rev-parse', '--show-prefix') !== '\n') return null;
  const tracked = git('ls-files', '-z');
  const status = git('status', '--porcelain=v1', '--no-renames', '--untracked-files=all', '--ignored=matching', '-z');
  if (tracked === null || status === null) return null;
  const statuses = new Map(status.split('\0').filter(Boolean).map(line => [line.slice(3), line.slice(0, 2)]));
  return { tracked: new Set(tracked.split('\0')), statuses, git,
    shallow: git('rev-parse', '--is-shallow-repository')?.trim() ?? 'unknown' };
}

function metadata(content, path) {
  const split = content.split(/\r?\n/u);
  if (split[0] !== '---') return { status: 'FAIL', reason: 'Frontmatter opening delimiter absent.' };
  const end = split.indexOf('---', 1);
  if (end < 0) return { status: 'FAIL', reason: 'Frontmatter closing delimiter absent.' };
  const fields = {};
  for (const line of split.slice(1, end)) {
    const match = /^(name|description): ([\p{L}\p{N}][^#:\[\]{}'"|>]*?)\s*$/u.exec(line);
    if (!match || Object.hasOwn(fields, match[1])) return { status: 'UNKNOWN', reason: 'Needs full YAML validation.' };
    fields[match[1]] = match[2];
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fields.name ?? '') || fields.name.length > 64
      || fields.name !== basename(dirname(path)) || !fields.description || fields.description.length > 1024) {
    return { status: 'FAIL', reason: 'Required metadata invalid or directory mismatch.' };
  }
  return { status: 'PASS', reason: 'Simple portable frontmatter subset.', metadataTokens: estimate(split.slice(1, end).join('\n')) };
}

const estimate = content => Math.ceil(Buffer.byteLength(content, 'utf8') / 4);
const canInspect = item => item.type !== 'Memory' && (textType.test(item.path) || item.type === 'Rule')
  && !/^(Configuration|Hook|Script)$/.test(item.type);
const forOutput = value => redact(value);
const date = value => /^\d{4}-\d\d-\d\dT/.test(value ?? '') && Number.isFinite(Date.parse(value))
  ? new Date(value).toISOString() : null;

function simpleAnchors(content) {
  const anchors = new Set(), seen = new Map();
  let fence;
  for (const line of content.split(/\r?\n/u)) {
    const delim = /^ {0,3}(\x60{3,}|~{3,})(.*)$/.exec(line);
    if (delim) {
      if (!fence) fence = delim[1];
      else if (delim[1][0] === fence[0] && delim[1].length >= fence.length && !delim[2].trim()) fence = null;
      continue;
    }
    if (fence) continue;
    const heading = /^ {0,3}#{1,6}\s+([a-z0-9][a-z0-9 -]*?)(?:\s+#+)?\s*$/i.exec(line);
    if (!heading) continue;
    const slug = heading[1].toLowerCase().replaceAll(' ', '-');
    const repeats = seen.get(slug) ?? 0;
    anchors.add(repeats ? `${slug}-${repeats}` : slug);
    seen.set(slug, repeats + 1);
  }
  return anchors;
}

function references(root, path, content, anchorCache, anchorScope) {
  const resolvesAnchor = (target, fragment) => {
    if ((anchorScope && !anchorScope.has(target)) || !target.endsWith('.md') || classify(target)?.type === 'Memory') return false;
    if (!anchorCache.has(target) && anchorCache.size < 128) {
      let anchors = new Set();
      try {
        const text = target === path ? content : new TextDecoder('utf-8', { fatal: true }).decode(boundedRead(root, target).bytes);
        anchors = simpleAnchors(text);
      } catch { /* Leave an unverified anchor for the follow-up inspection. */ }
      anchorCache.set(target, anchors);
    }
    return anchorCache.get(target)?.has(decodeURIComponent(fragment));
  };
  const result = [];
  let fence;
  for (const [index, line] of content.split(/\r?\n/u).entries()) {
    const delim = /^ {0,3}(\x60{3,}|~{3,})(.*)$/.exec(line);
    if (delim) {
      if (!fence) fence = delim[1];
      else if (delim[1][0] === fence[0] && delim[1].length >= fence.length && !delim[2].trim()) fence = null;
      continue;
    }
    if (fence) continue;
    for (const match of line.matchAll(/(?<!!)\]\((?:<([^>]+)>|([^\s)]+))\)/gu)) {
      if (result.length === 100) return { entries: result, truncated: true };
      const raw = match[1] ?? match[2];
      const ref = { line: index + 1, status: 'Unverified syntax' };
      try {
        const [target, anchor] = raw.split('#');
        const decoded = decodeURIComponent(target.split('?')[0]);
        if (!decoded) ref.status = anchor && resolvesAnchor(path, anchor) ? 'Present' : 'Anchor unverified';
        else if (/^https?:\/\//i.test(decoded)) ref.status = 'External unverified';
        else {
          const resolved = posix.normalize(posix.join(posix.dirname(path), decoded));
          if (isArcForgePath(resolved)) continue;
          if (decoded.startsWith('/') || !relativePath(resolved) || resolved.split('/').some(excludedName)) ref.status = 'Outside scope or unsupported';
          else {
            scoped(root, resolved);
            if (forOutput(resolved) === resolved) ref.target = resolved;
            ref.status = anchor && !resolvesAnchor(resolved, anchor) ? 'Target present; anchor unverified' : 'Present';
          }
        }
      } catch (error) {
        ref.status = error.code === 'ENOENT' || error.code === 'ENOTDIR' ? 'Missing target' : 'Unverified access or syntax';
        // Do not emit raw target strings, including missing paths and URL credentials.
      }
      result.push(ref);
    }
  }
  return { entries: result, truncated: /(?:\[[^\]\n]+\]\s*\[|^\s*\[[^\]\n]+\]:|<a\b|@(?:\.{1,2}\/|[^\s]+\.(?:md|mdc)\b)|\]\([^)\n]*\s+[^)\n]*\))/imu.test(content) };
}

function inspectConfiguration(root, path) {
  if (!path.endsWith('.json')) return { status: 'UNKNOWN', features: [] };
  let bytes;
  try { ({ bytes } = boundedRead(root, path)); } catch { return { status: 'UNKNOWN', features: [] }; }
  try {
    const config = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (!config || typeof config !== 'object' || Array.isArray(config)) return { status: 'FAIL', features: [] };
    const features = [];
    for (const [feature, keys] of Object.entries({ mcp: ['mcpServers', 'mcp'], hooks: ['hooks'],
      permissions: ['permissions', 'approvalPolicy', 'sandboxMode', 'permission'] })) {
      if (keys.some(key => Object.hasOwn(config, key) && config[key] !== null
        && (typeof config[key] !== 'object' || Object.keys(config[key]).length))) features.push(feature);
    }
    return { status: 'PASS', features };
  } catch { return { status: 'FAIL', features: [] }; }
}

export function scan(rootPath, { only = [], includeGit = false, maxEntries = 100000, now = new Date() } = {}) {
  const root = auditRoot(rootPath);
  const git = includeGit ? trustedGit(root) : null;
  const files = [], groups = new Map();
  const configurationChecks = [], markers = new Set();
  const anchorCache = new Map();
  const skipped = { linked: 0, unreadable: 0, unsafePath: 0, traversalLimit: false };
  const selected = [...new Set(only)].filter(path => !isArcForgePath(path)).sort();
  const anchorScope = only.length ? new Set(selected) : null;
  let visited = 0, historyBudget = 100;
  const capture = (path, candidate) => {
    if (forOutput(path) !== path) { skipped.unsafePath++; return; }
    const item = { path, ...candidate, freshness: 'Unverified freshness', lastValidated: null, action: 'Review when applicable' };
    try {
      const stat = lstatSync(scoped(root, path));
      item.bytes = stat.size;
      item.modified = stat.mtime.toISOString();
      item.daysSinceModification = Math.max(0, Math.floor((now - stat.mtime) / 86400000));
      item.timestampBasis = 'Filesystem modification; not creation';
      item.tracking = git ? (git.tracked.has(path) ? 'Tracked' : 'Not tracked') : 'Unknown';
      item.localStatus = git ? (git.statuses.get(path) ?? (git.tracked.has(path) ? 'Clean' : 'Not reported')) : 'Unknown';
      item.firstObservedAddition = item.lastCommittedModification = null;
      if (git?.tracked.has(path) && historyBudget > 0) {
        historyBudget--;
        const history = git.git('log', '--follow', '--format=%cI%x00', '--name-status', '-z', '--diff-filter=AMR', '--', path);
        const records = [...(history ?? '').matchAll(/(\d{4}-\d\d-\d\dT[^\x00\n]+)\x00/g)];
        const additions = [...(history ?? '').matchAll(/(\d{4}-\d\d-\d\dT[^\x00\n]+)\x00+\s*A\x00/g)];
        item.lastCommittedModification = date(records[0]?.[1]);
        item.firstObservedAddition = date(additions.at(-1)?.[1]);
        item.history = git.shallow === 'false' ? 'Observed; rename/copy ancestry may be incomplete' : 'Shallow or unverified history';
      }
      if (!canInspect(item)) {
        if (item.type === 'Configuration') configurationChecks.push({ path, ...inspectConfiguration(root, path) });
        item.validation = { status: 'UNKNOWN', reason: 'No semantic or effective runtime validation.' };
      }
      else {
        const { bytes } = boundedRead(root, path);
        const content = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
        item.sha256 = digest(bytes);
        item.lines = content ? content.replace(/\r?\n$/u, '').split(/\r?\n/u).length : 0;
        item.words = content.trim() ? content.trim().split(/\s+/u).length : 0;
        item.estimatedTokens = estimate(content);
        item.validation = item.type === 'Skill' ? metadata(content, path) : { status: 'UNKNOWN', reason: 'Semantic validation not run.' };
        const links = references(root, path, content, anchorCache, anchorScope);
        item.references = links.entries;
        item.referencesTruncated = links.truncated;
        item.issues = links.entries.filter(ref => ref.status === 'Missing target').map(ref => `Missing local link at line ${ref.line}`);
        if (item.validation.status === 'FAIL') item.issues.push(item.validation.reason);
        if (item.issues.length) item.action = 'Inspect structural findings';
        if (item.words) {
          const normalized = digest(content.trim().replace(/\s+/gu, ' '));
          if (!groups.has(normalized)) groups.set(normalized, []);
          groups.get(normalized).push(item);
        }
      }
    } catch {
      skipped.unreadable++;
      item.validation = { status: 'UNKNOWN', reason: 'Inaccessible, linked, oversized, changed, or not UTF-8.' };
    }
    files.push(item);
  };
  function walk(parent = '', depth = 0) {
    if (depth > 40 || visited >= maxEntries) { skipped.traversalLimit = true; return; }
    let entries;
    try { entries = readdirSync(parent ? scoped(root, parent) : root, { withFileTypes: true }); }
    catch { skipped.unreadable++; return; }
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
      if (!parent && entry.name === '.git' && !entry.isSymbolicLink()) markers.add('git');
      if (excludedName(entry.name)) continue;
      const path = parent ? `${parent}/${entry.name}` : entry.name;
      if (isArcForgePath(path)) continue;
      if (++visited > maxEntries) { skipped.traversalLimit = true; break; }
      if (!relativePath(path)) { skipped.unsafePath++; continue; }
      if (entry.isSymbolicLink()) { skipped.linked++; continue; }
      if (entry.isFile()) {
        if (/^(?:AGENTS|CLAUDE)\.md$/.test(entry.name)) markers.add('instruction');
        if (/^(?:evals|evaluations)\/.*\.(?:json|ya?ml|py|mjs)$/i.test(path)) markers.add('behavioralEvaluations');
        if (/^\.github\/workflows\/.*\.ya?ml$/i.test(path)) markers.add('workflows');
        const stack = { 'package.json': 'JavaScript/TypeScript', 'pyproject.toml': 'Python', 'go.mod': 'Go', 'Cargo.toml': 'Rust',
          'pom.xml': 'JVM', 'Gemfile': 'Ruby', 'composer.json': 'PHP' }[entry.name];
        if (typeof stack === 'string') markers.add(stack);
      }
      if (entry.isDirectory()) walk(path, depth + 1);
      else if (entry.isFile()) {
        const candidate = classify(path);
        if (candidate) capture(path, candidate);
      }
    }
  }
  if (only.length) {
    for (const path of selected) {
      if (!relativePath(path) || path.split('/').some(excludedName)) throw new Error('Invalid focused scan path.');
      const type = classify(path);
      if (!type) throw new Error('Focused scan path is not a recognized configuration artifact.');
      capture(path, type);
    }
  } else walk();
  const duplicates = [...groups.values()].filter(group => group.length > 1).map(group => ({
    paths: group.map(file => file.path), extraEstimatedTokens: group.slice(1).reduce((sum, file) => sum + file.estimatedTokens, 0),
  }));
  const context = {};
  for (const item of files) if (item.estimatedTokens !== undefined) context[item.type] = (context[item.type] ?? 0) + item.estimatedTokens;
  return {
    schemaVersion: 1, capturedAt: now.toISOString(), git: git ? { shallow: git.shallow, historyLookupLimit: 100 } : null,
    diagnostics: { configurationChecks, markers: [...markers].sort(), gitRequested: includeGit },
    scope: only.length ? 'Selected project files' : 'Project candidates', selected: selected.map(forOutput), skipped, files, duplicates,
    context: { method: 'Static estimate: ceil(UTF-8 bytes / 4) per file, inspected text only', byType: context,
      discovered: Object.values(context).reduce((sum, value) => sum + value, 0),
      rootCandidates: files.filter(file => file.inferredActivation === 'Root instruction candidate').reduce((sum, file) => sum + (file.estimatedTokens ?? 0), 0),
      scopedCandidates: files.filter(file => file.inferredActivation === 'Scoped instruction candidate').reduce((sum, file) => sum + (file.estimatedTokens ?? 0), 0),
      skillMetadata: files.reduce((sum, file) => sum + (file.validation.metadataTokens ?? 0), 0),
      duplicates: duplicates.reduce((sum, group) => sum + group.extraEstimatedTokens, 0) },
    limitations: ['Runtime loading, semantic findings and freshness are not inferred.',
      'Reference probe handles common inline Markdown links and simple ATX anchors. Git requires trusted-repository opt-in.',
      'Only common configuration paths are probed; verify runtime paths independently.'],
  };
}

if (import.meta.main) cli(() => {
  const { values } = parseArgs({ options: { root: { type: 'string', default: '.' }, only: { type: 'string', multiple: true }, 'trusted-git': { type: 'boolean' } } });
  console.log(json(scan(values.root, { only: values.only, includeGit: values['trusted-git'] })).trimEnd());
});
