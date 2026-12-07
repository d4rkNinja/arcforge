import { chmodSync, closeSync, fsyncSync, openSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { auditRoot, boundedRead, cli, digest, json, project, redact } from './common.mjs';
import { classify, isArcForgePath } from './scan.mjs';

function exclusive(path, bytes, mode) {
  const fd = openSync(path, 'wx', mode);
  try { writeFileSync(fd, bytes); fsyncSync(fd); } finally { closeSync(fd); }
}

export function repair({ root, path, expected, replacement, candidateHash, recovery, authorized, beforeReplace = () => {} }) {
  if (authorized !== true) throw new Error('Repair authority must be established before using this helper.');
  const tree = auditRoot(root);
  const privateDir = project(recovery);
  if (privateDir === tree || privateDir.startsWith(tree + sep)) throw new Error('Recovery directory must be outside the audited tree.');
  if (!/^[a-f0-9]{64}$/.test(expected ?? '') || !/^[a-f0-9]{64}$/.test(candidateHash ?? '')) {
    throw new Error('Provide both baseline and approved candidate SHA-256 fingerprints.');
  }
  if (!['Instruction', 'Skill', 'Reference', 'Rule'].includes(classify(path)?.type)
      || !/\.(?:md|mdc|txt)$/i.test(path) || /(?:^|\/)(?:\.arcforge|node_modules|\.git|context-doctor)(?:\/|$)/i.test(path)
      || isArcForgePath(path) || redact(path) !== path) throw new Error('Only ordinary non-bundled project instruction, skill and reference text can be replaced.');
  const current = boundedRead(tree, path);
  const staged = resolve(replacement);
  const { bytes } = boundedRead(project(dirname(staged)), relative(dirname(staged), staged));
  const after = digest(bytes);
  if (digest(current.bytes) !== expected) throw new Error('Baseline fingerprint mismatch; no edit applied.');
  if (after !== candidateHash) throw new Error('Candidate fingerprint mismatch; no edit applied.');
  if (after === expected) throw new Error('Candidate is identical to the baseline.');
  // Do not back up raw content if common sensitive formats are recognized.
  const texts = [current.bytes, bytes].map(buffer => {
    const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(buffer);
    if (redact(text) !== text) throw new Error('Possible sensitive content; use an approved private recovery mechanism instead.');
    return text;
  });
  if (texts[0].replaceAll('\r\n', '\n') !== texts[1].replaceAll('\r\n', '\n')) {
    throw new Error('Only line-ending corrections are supported by the helper; review other edits using the preservation workflow.');
  }
  const id = randomUUID();
  const backup = `baseline-${id}.bin`;
  exclusive(join(privateDir, backup), current.bytes, 0o600);
  const temporary = join(dirname(current.target), `.context-doctor-${id}.tmp`);
  exclusive(temporary, bytes, 0o600);
  try {
    chmodSync(temporary, current.stat.mode & 0o777);
    beforeReplace();
    const live = boundedRead(tree, path);
    if (digest(live.bytes) !== expected || live.stat.dev !== current.stat.dev || live.stat.ino !== current.stat.ino
        || live.stat.mode !== current.stat.mode) throw new Error('File changed before replacement; existing work was not overwritten.');
    renameSync(temporary, current.target);
  } finally {
    try { unlinkSync(temporary); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  try {
    if (digest(boundedRead(tree, path).bytes) !== after) throw new Error('Fingerprint changed.');
  } catch {
    throw new Error(`Replacement verification failed; inspect the private recovery copy ${backup}.`);
  }
  return { path, beforeSha256: expected, afterSha256: after, recoveryFile: backup };
}

if (import.meta.main) cli(() => {
  const { values } = parseArgs({ options: {
    ...Object.fromEntries(['root', 'path', 'expected', 'replacement', 'candidateHash', 'recovery'].map(key => [key, { type: 'string' }])),
    authorized: { type: 'boolean' },
  } });
  if (Object.keys(values).length !== 7) throw new Error('Pass --root, --path, --expected, --replacement, --candidateHash, --recovery and --authorized.');
  console.log(json(repair(values)).trimEnd());
});
