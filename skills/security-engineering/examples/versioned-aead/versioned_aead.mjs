import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";

const VERSION = "v1";
const ALGORITHM = "A256GCM";
const KEY_BYTES = 32;
const NONCE_BYTES = 12;
const TAG_BYTES = 16;

export class CryptoError extends Error {}

function requireKey(key, label) {
  if (!Buffer.isBuffer(key) || key.length !== KEY_BYTES) {
    throw new CryptoError(`${label} must be a ${KEY_BYTES}-byte key`);
  }
  return key;
}

export function deriveKey(masterSecret, purpose, salt = Buffer.alloc(0)) {
  if (!Buffer.isBuffer(masterSecret) || masterSecret.length < KEY_BYTES) {
    throw new CryptoError("master secret must be at least 32 bytes");
  }
  if (typeof purpose !== "string" || purpose.length === 0) {
    throw new CryptoError("purpose label is required");
  }
  if (!Buffer.isBuffer(salt)) throw new CryptoError("salt must be a buffer");
  return Buffer.from(hkdfSync(
    "sha256", masterSecret, salt, Buffer.from(`arcforge:${purpose}:v1`, "utf8"), KEY_BYTES,
  ));
}

// Length-prefixed fields make the authenticated context unambiguous.
function associatedData(context) {
  const fields = [VERSION, ALGORITHM, context.keyId, context.tenant];
  return Buffer.concat(fields.flatMap((value) => {
    const bytes = Buffer.from(String(value), "utf8");
    return [Buffer.from(`${bytes.length}:`, "utf8"), bytes];
  }));
}

function currentKey(keyRing) {
  const entries = Object.entries(keyRing).filter(([, entry]) => entry.status === "current");
  if (entries.length !== 1) throw new CryptoError("exactly one current key is required");
  const [keyId, entry] = entries[0];
  return [keyId, requireKey(entry.key, `key ${keyId}`)];
}

export function encrypt({ keyRing, plaintext, tenant }) {
  if (typeof plaintext !== "string") throw new CryptoError("plaintext must be a string");
  if (typeof tenant !== "string" || tenant.length === 0) throw new CryptoError("tenant is required");
  const [keyId, key] = currentKey(keyRing);
  const nonce = randomBytes(NONCE_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key, nonce, { authTagLength: TAG_BYTES });
  cipher.setAAD(associatedData({ keyId, tenant }));
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const payload = Buffer.concat([ciphertext, cipher.getAuthTag()]);
  return [VERSION, ALGORITHM, keyId, nonce.toString("base64url"), payload.toString("base64url")].join(".");
}

export function decrypt({ keyRing, token, tenant }) {
  const parts = String(token).split(".");
  if (parts.length !== 5) throw new CryptoError("malformed token");
  const [version, algorithm, keyId, nonceText, payloadText] = parts;
  if (version !== VERSION || algorithm !== ALGORITHM) throw new CryptoError("unsupported format");
  const entry = keyRing[keyId];
  if (!entry) throw new CryptoError("unknown key");
  const key = requireKey(entry.key, `key ${keyId}`);
  const nonce = Buffer.from(nonceText, "base64url");
  const payload = Buffer.from(payloadText, "base64url");
  if (nonce.length !== NONCE_BYTES || payload.length < TAG_BYTES) throw new CryptoError("malformed token");
  const ciphertext = payload.subarray(0, -TAG_BYTES);
  const tag = payload.subarray(-TAG_BYTES);
  const decipher = createDecipheriv("aes-256-gcm", key, nonce, { authTagLength: TAG_BYTES });
  decipher.setAAD(associatedData({ keyId, tenant }));
  decipher.setAuthTag(tag);
  try {
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
  } catch {
    throw new CryptoError("authentication failed");
  }
}
