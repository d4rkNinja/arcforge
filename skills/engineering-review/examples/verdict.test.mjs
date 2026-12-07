import assert from "node:assert/strict";
import test from "node:test";

function verdict({ critical, high, medium, low }, decisiveEvidenceCurrent) {
  const blocked = critical + high + medium > 0;
  const recommendation = blocked
    ? "DO NOT APPROVE"
    : decisiveEvidenceCurrent ? "APPROVE" : "INSUFFICIENT EVIDENCE";

  if (!decisiveEvidenceCurrent) return { recommendation, score: null };

  const raw = 100 - 40 * critical - 20 * high - 10 * medium - 3 * low;
  const ceiling = critical ? 39 : high ? 69 : medium ? 84 : 100;
  return { recommendation, score: Math.min(Math.max(0, raw), ceiling) };
}

test("severity ceilings, low deductions and zero floor", () => {
  for (const [counts, expected] of [
    [[0, 0, 0, 0], 100], [[0, 0, 0, 1], 97],
    [[0, 0, 1, 0], 84], [[0, 1, 0, 0], 69],
    [[1, 0, 0, 0], 39], [[3, 0, 0, 0], 0],
  ]) {
    const [critical, high, medium, low] = counts;
    assert.equal(verdict({ critical, high, medium, low }, true).score, expected);
  }
});

test("stale decisive evidence withholds score and a known blocker still rules out approval", () => {
  const clean = { critical: 0, high: 0, medium: 0, low: 0 };
  assert.deepEqual(verdict(clean, false), { recommendation: "INSUFFICIENT EVIDENCE", score: null });
  assert.deepEqual(verdict({ ...clean, critical: 1 }, false), { recommendation: "DO NOT APPROVE", score: null });
});

// Separate illustration for a declared weighted rubric, not a severity deduction.
function weightedReadout(passed, failed, unknown) {
  const evaluated = passed + failed;
  const applicable = evaluated + unknown;
  return {
    observed: evaluated ? 100 * passed / evaluated : null,
    coverage: applicable ? 100 * evaluated / applicable : null,
    verified: applicable ? 100 * passed / applicable : null,
  };
}

test("weighted calibration does not mistake sparse or absent evidence for verification", () => {
  assert.deepEqual(weightedReadout(13, 0, 87), { observed: 100, coverage: 13, verified: 13 });
  assert.deepEqual(weightedReadout(0, 0, 87), { observed: null, coverage: 0, verified: 0 });
  assert.deepEqual(weightedReadout(0, 0, 0), { observed: null, coverage: null, verified: null });
});
