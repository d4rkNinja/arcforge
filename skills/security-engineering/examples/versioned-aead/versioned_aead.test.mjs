import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import test from "node:test";
import { CryptoError, decrypt, deriveKey, encrypt } from "./versioned_aead.mjs";

const master = randomBytes(32);

function ringWith(entries) {
  return Object.fromEntries(entries.map(([id, key, status]) => [id, { key, status }]));
}

test("derivation is stable and separated by purpose and salt", () => {
  const salt = Buffer.from("tenant-a");
  const first = deriveKey(master, "field-encryption", salt);
  assert.deepEqual(first, deriveKey(master, "field-encryption", salt));
  assert.notDeepEqual(first, deriveKey(master, "search-index", salt));
  assert.notDeepEqual(first, deriveKey(master, "field-encryption", Buffer.from("tenant-b")));
  assert.equal(first.length, 32);
});

test("round trip binds tenant context", () => {
  const ring = ringWith([["k1", deriveKey(master, "field-encryption"), "current"]]);
  const token = encrypt({ keyRing: ring, plaintext: "card ending 4242", tenant: "tenant-a" });
  assert.equal(decrypt({ keyRing: ring, token, tenant: "tenant-a" }), "card ending 4242");
  assert.throws(() => decrypt({ keyRing: ring, token, tenant: "tenant-b" }), CryptoError);
});

test("empty plaintext is supported", () => {
  const ring = ringWith([["k1", deriveKey(master, "field-encryption"), "current"]]);
  const token = encrypt({ keyRing: ring, plaintext: "", tenant: "t" });
  assert.equal(decrypt({ keyRing: ring, token, tenant: "t" }), "");
});

test("tampering with ciphertext or tag is rejected", () => {
  const ring = ringWith([["k1", deriveKey(master, "field-encryption"), "current"]]);
  const token = encrypt({ keyRing: ring, plaintext: "authoritative", tenant: "t" });
  const parts = token.split(".");
  const payload = Buffer.from(parts[4], "base64url");
  for (const index of [0, payload.length - 1]) {
    const changed = Buffer.from(payload);
    changed[index] ^= 0x01;
    const forged = [...parts.slice(0, 4), changed.toString("base64url")].join(".");
    assert.throws(() => decrypt({ keyRing: ring, token: forged, tenant: "t" }), CryptoError);
  }
});

test("unknown version, algorithm, and key fail closed", () => {
  const ring = ringWith([["k1", deriveKey(master, "field-encryption"), "current"]]);
  const parts = encrypt({ keyRing: ring, plaintext: "x", tenant: "t" }).split(".");
  for (const [index, value] of [[0, "v2"], [1, "A128GCM"], [2, "k9"]]) {
    const mutated = [...parts];
    mutated[index] = value;
    assert.throws(() => decrypt({ keyRing: ring, token: mutated.join("."), tenant: "t" }), CryptoError);
  }
  for (const token of ["", "v1.A256GCM.k1", "v1.A256GCM.k1.%%%.%%%"]) {
    assert.throws(() => decrypt({ keyRing: ring, token, tenant: "t" }), CryptoError);
  }
});

test("rotation keeps old tokens readable while new writes use the new key", () => {
  const oldKey = deriveKey(master, "field-encryption", Buffer.from("old"));
  const newKey = deriveKey(master, "field-encryption", Buffer.from("new"));
  const oldRing = ringWith([["old", oldKey, "current"]]);
  const oldToken = encrypt({ keyRing: oldRing, plaintext: "retained", tenant: "t" });
  const rotated = ringWith([["old", oldKey, "decrypt-only"], ["new", newKey, "current"]]);
  assert.equal(decrypt({ keyRing: rotated, token: oldToken, tenant: "t" }), "retained");
  assert.equal(encrypt({ keyRing: rotated, plaintext: "fresh", tenant: "t" }).split(".")[2], "new");
});

test("encryption requires exactly one current key and a full-length key", () => {
  const key = deriveKey(master, "field-encryption");
  assert.throws(() => encrypt({ keyRing: {}, plaintext: "x", tenant: "t" }), CryptoError);
  assert.throws(() => encrypt({ keyRing: ringWith([["a", key, "current"], ["b", key, "current"]]), plaintext: "x", tenant: "t" }), CryptoError);
  assert.throws(() => encrypt({ keyRing: ringWith([["a", Buffer.alloc(16), "current"]]), plaintext: "x", tenant: "t" }), CryptoError);
  assert.throws(() => deriveKey(Buffer.alloc(8), "purpose"), CryptoError);
});

test("fresh nonces are used for every encryption", () => {
  const ring = ringWith([["k1", deriveKey(master, "field-encryption"), "current"]]);
  const nonces = new Set(Array.from({ length: 2000 }, () =>
    encrypt({ keyRing: ring, plaintext: "same", tenant: "t" }).split(".")[3]));
  assert.equal(nonces.size, 2000);
});
