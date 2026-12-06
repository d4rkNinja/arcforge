import assert from "node:assert/strict";
import test from "node:test";

// A single serialized authority stands in for consensus-backed storage.
class ShipmentStore {
  #epoch = 1;
  #owner = "east";
  #effects = new Map();

  promote(expectedEpoch, owner) {
    if (expectedEpoch !== this.#epoch) return null;
    this.#owner = owner;
    return ++this.#epoch;
  }

  dispatch({ owner, epoch, effectId, shipment }) {
    if (epoch !== this.#epoch || owner !== this.#owner) return "stale";
    if (this.#effects.has(effectId)) {
      return this.#effects.get(effectId) === shipment ? "replayed" : "conflict";
    }
    this.#effects.set(effectId, shipment);
    return "committed";
  }
}

test("promotion rejects a former owner even if it can still reach storage", () => {
  const store = new ShipmentStore();
  const dispatch = { owner: "east", epoch: 1, effectId: "request-1", shipment: "one" };
  assert.equal(store.dispatch(dispatch), "committed");
  const newEpoch = store.promote(1, "west");
  assert.equal(newEpoch, 2);
  assert.equal(store.promote(1, "east"), null);
  const late = { ...dispatch, effectId: "request-2" };
  assert.equal(store.dispatch(late), "stale");
  assert.equal(store.dispatch({ ...late, epoch: newEpoch }), "stale");
  assert.equal(store.dispatch({ ...dispatch, owner: "west", epoch: newEpoch }), "replayed");
  assert.equal(store.dispatch({ ...late, owner: "west", epoch: newEpoch }), "committed");
  assert.equal(store.dispatch({ ...dispatch, owner: "west", epoch: newEpoch, shipment: "two" }), "conflict");
});
