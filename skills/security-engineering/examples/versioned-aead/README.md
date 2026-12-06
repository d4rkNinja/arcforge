# Versioned authenticated encryption

## Engineering problem

Field-level encryption fails quietly when nonces repeat, context is not
authenticated, or an old key version becomes unreadable after rotation. This
example shows a small envelope format with authenticated context, explicit key
versions, rotation overlap, and fail-closed parsing.

## Research basis

- 064 Cryptography §§3, 7.6, 7.8, 7.12-7.14, 15-17: AEAD-only encryption, nonce
  uniqueness, key separation, versioned keys, envelope lifecycle, fail-closed
  verification, and custom-crypto avoidance.
- 063 Secrets Management §7: key custody and rotation boundaries.
- 127 Randomness and Token Generation: OS CSPRNG for nonces.
- 026 Data Integrity and 076/077 Backup/Restore: ciphertext integrity and recovery
  with the keys required to read restored data.
- 066 Privacy and Sensitive Data: classification and field-level protection.

Canonical sources are bundled under `references/papers/` in the security skill.

## Invariants

1. A (key, nonce) pair protects at most one message; nonces are 96-bit random
   values from the OS CSPRNG.
2. Only AEAD ciphertext is accepted. Decryption authenticates before returning
   plaintext, and every failure produces the same generic error.
3. The authenticated context includes format version, algorithm, key ID, and
   tenant. Moving a token to another tenant or editing its header fails.
4. Unknown versions, algorithms, and key IDs fail closed.
5. Exactly one key is current for writes; decrypt-only keys remain available
   during rotation overlap.
6. Purpose and salt separation through HKDF prevents key reuse across fields or
   tenants.

## Contract

```js
deriveKey(masterSecret: Buffer(>=32), purpose: string, salt?: Buffer): Buffer(32)
encrypt({ keyRing, plaintext: string, tenant: string }): string
decrypt({ keyRing, token: string, tenant: string }): string
```

`keyRing` maps a key ID to `{ key: Buffer(32), status: "current" | "decrypt-only" }`.
The token is `v1.A256GCM.<keyId>.<nonce>.<ciphertext+tag>` with base64url fields.

## Failure cases covered

- Modified ciphertext or authentication tag.
- Wrong tenant context.
- Unknown version, algorithm, or key ID.
- Malformed or truncated token.
- Rotation with an old decrypt-only key.
- Missing, duplicate-current, or wrong-length keys.
- Repeated encryption producing repeated nonces.

Run with `node --test versioned_aead.test.mjs`.

## Known limitations

- This demonstrates correct composition of a platform primitive; it does not
  prove AES-GCM or HKDF secure. Those guarantees come from Node/OpenSSL and the
  published standards.
- Keys live in process memory. The example cannot promise secure erasure.
- Random 96-bit nonces have a negligible but nonzero collision probability; very
  high message counts per key should move to a persisted counter or
  XChaCha20-Poly1305.
- There is no KMS/HSM integration, key commitment, or multi-process nonce
  coordination beyond the CSPRNG.
- Backup recovery is only represented by keeping old key versions available; a
  real deployment must test restore against current key state.
