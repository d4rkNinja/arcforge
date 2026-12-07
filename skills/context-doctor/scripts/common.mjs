import { createHash } from 'node:crypto';
import { constants, closeSync, fstatSync, lstatSync, openSync, readSync, realpathSync } from 'node:fs';
import { isAbsolute, join, resolve, sep } from 'node:path';
import { homedir } from 'node:os';

export const digest = value => createHash('sha256').update(value).digest('hex');
export const json = value => `${JSON.stringify(value, null, 2)}\n`;
export const maxJson = 32 * 1024 * 1024;
export function load(path) {
  const fd = openSync(path, constants.O_RDONLY | (constants.O_NONBLOCK ?? 0));
  try {
    const stat = fstatSync(fd);
    if (!stat.isFile() || stat.size > maxJson) throw new Error('Expected a regular JSON input up to 32 MiB.');
    const bytes = Buffer.alloc(stat.size + 1);
    let count = 0;
    while (count < bytes.length) {
      const got = readSync(fd, bytes, count, bytes.length - count, null);
      if (!got) break;
      count += got;
    }
    const after = fstatSync(fd);
    if (count !== stat.size || after.mtimeMs !== stat.mtimeMs || after.ctimeMs !== stat.ctimeMs) {
      throw new Error('JSON input changed while reading.');
    }
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, count)));
  } finally {
    closeSync(fd);
  }
}
export const maxFile = 2 * 1024 * 1024;
export const relativePath = value => typeof value === 'string' && !isAbsolute(value)
  && !/[:\\\x00-\x1f\x7f]/u.test(value) && value.split('/').every(part => part && part !== '.' && part !== '..' && !/[. ]$/u.test(part));

export function scoped(root, path) {
  if (!relativePath(path)) throw new Error('Expected a portable project-relative path.');
  let current = root;
  for (const part of path.split('/')) {
    current = join(current, part);
    if (lstatSync(current).isSymbolicLink() || realpathSync(current) !== current) {
      throw new Error('Linked or redirected path skipped.');
    }
  }
  return current;
}

export function project(path) {
  const absolute = resolve(path);
  const canonical = realpathSync(absolute);
  // Casing differences can occur on Windows; still check every component for links.
  for (let current = absolute; current !== resolve(current, '..'); current = resolve(current, '..')) {
    if (lstatSync(current).isSymbolicLink()) throw new Error('Project path must not traverse links.');
  }
  if (!lstatSync(canonical).isDirectory() || (!canonical.includes(sep) || canonical === resolve(canonical, '..'))) {
    throw new Error('Choose a project directory, not a filesystem root.');
  }
  return canonical;
}

export function auditRoot(path) {
  const root = project(path);
  const home = realpathSync(homedir());
  const compare = value => process.platform === 'win32' ? value.toLowerCase() : value;
  if (compare(root) === compare(home) || compare(home).startsWith(compare(root) + sep)) {
    throw new Error('Scanning or repairing the home directory or its ancestors is not supported.');
  }
  return root;
}

export function boundedRead(root, path) {
  const target = scoped(root, path);
  const expected = lstatSync(target);
  if (!expected.isFile() || expected.nlink !== 1 || expected.size > maxFile) throw new Error('Not a bounded, ordinary file.');
  const fd = openSync(target, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0));
  try {
    const before = fstatSync(fd);
    if (!before.isFile() || before.nlink !== 1 || before.dev !== expected.dev || before.ino !== expected.ino || before.size > maxFile) {
      throw new Error('File identity changed.');
    }
    const bytes = Buffer.alloc(before.size + 1);
    let count = 0;
    while (count < bytes.length) {
      const got = readSync(fd, bytes, count, bytes.length - count, null);
      if (!got) break;
      count += got;
    }
    const after = fstatSync(fd);
    if (count !== before.size || after.size !== before.size || before.mtimeMs !== after.mtimeMs
        || before.ctimeMs !== after.ctimeMs || scoped(root, path) !== target) throw new Error('File changed while reading.');
    return { bytes: bytes.subarray(0, count), stat: before, target };
  } finally {
    closeSync(fd);
  }
}

export function cli(run) {
  try { run(); } catch (error) {
    // Native I/O and parser messages can contain absolute paths or portions of input.
    console.error(error.code || error instanceof SyntaxError ? 'Context Doctor: input, access or filesystem error.' : `Context Doctor: ${error.message}`);
    process.exitCode = 1;
  }
}

export function redact(text) {
  return text
    .replace(/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g, '[REDACTED KEY]')
    .replace(/\b(?:gh[pousr]_[A-Za-z0-9_]{12,}|github_pat_[A-Za-z0-9_]{12,}|sk-[A-Za-z0-9_-]{12,}|AKIA[A-Z0-9]{16})\b/g, '[REDACTED TOKEN]')
    .replace(/\bBearer[ \t]+[^\s"'<>]+/gi, 'Bearer [REDACTED]')
    .replace(/(["']?[\w-]*(?:api[_-]?key|password|passwd|client[_-]?secret|access[_-]?token|refresh[_-]?token|authorization|secret|credential)[\w-]*["']?[ \t]*[:=])[ \t]*[^\r\n]+/gi, '$1 [REDACTED]')
    .replace(/\b([a-z][a-z0-9+.-]*:\/\/)[^\s/]+:[^\s/@]+@/gi, '$1[REDACTED]@')
    .replace(/\bfile:\/\/[^\r\n"'<>|]+/gi, '[REDACTED PATH]')
    .replace(/(?:\b[A-Z]:[\\/](?![\\/])|\\\\)[^\r\n"'<>|]*/gi, '[REDACTED PATH]')
    .replace(/(^|[\s"'(=:[,])\/(?!\/)(?:Users|home|private|tmp|var|opt|etc|mnt|srv|root)\/[^\r\n"'<>|]*/gi, '$1[REDACTED PATH]');
}
