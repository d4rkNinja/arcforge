import assert from "node:assert/strict";
import test from "node:test";

import {
  SimulatedCrash,
  createBackfillState,
  processNextRow,
  restartFromDurableState,
  runToCompletion,
} from "./backfill.mjs";

const sourceRows = [
  { id: "account-001", legacyName: " Ada " },
  { id: "account-002", legacyName: " Grace " },
];

test("backfill completes once without duplicate target rows", () => {
  const state = createBackfillState(sourceRows);

  runToCompletion(state);

  assert.equal(state.checkpoint, sourceRows.length);
  assert.deepEqual(state.targetRows, [
    { sourceId: "account-001", displayName: "Ada" },
    { sourceId: "account-002", displayName: "Grace" },
  ]);
});

test("backfill restart after target write does not duplicate the row", () => {
  const state = createBackfillState(sourceRows);

  assert.throws(
    () => processNextRow(state, { crashAfterWrite: true }),
    SimulatedCrash,
  );
  assert.equal(state.checkpoint, 0);

  const restartedState = restartFromDurableState(state);
  runToCompletion(restartedState);

  assert.equal(restartedState.checkpoint, sourceRows.length);
  assert.deepEqual(restartedState.targetRows, [
    { sourceId: "account-001", displayName: "Ada" },
    { sourceId: "account-002", displayName: "Grace" },
  ]);
});
