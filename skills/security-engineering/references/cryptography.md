# Applied cryptography and key lifecycle

Use this reference when selecting primitives, storing ciphertext, managing keys or
certificates, or migrating a cryptographic format. Paper 064 owns algorithm and
parameter requirements, 065 owns TLS and PKI, 063 owns secret custody, 127 owns
randomness, and 026/076/077 own integrity and recovery evidence. This file connects
them into implementation decisions. Recheck current standards before relying on a
numeric parameter.

## Rules that prevent silent failure

- Use authenticated encryption only. Confidentiality without integrity is not
  encryption: AES-GCM, ChaCha20-Poly1305, or a reviewed encrypt-then-MAC composition.
  Never ECB, and never raw CBC or CTR output.
- A (key, nonce) pair must protect at most one message, across processes, restarts,
  replicas, and clock rollback. For 96-bit GCM nonces, persist a counter atomically
  or stay well inside NIST SP 800-38D collision bounds with random nonces. Prefer
  XChaCha20-Poly1305 when only random nonces are practical.
- Bind context with associated authenticated data: format version, algorithm, key
  ID, tenant, subject, purpose, and content type. A ciphertext moved to another
  tenant or field must fail authentication.
- Separate keys by purpose and protocol with HKDF labels. Never reuse one key for
  encryption, MAC, signing, and derivation, and never use `hash(secret)` as a KDF.
- Record algorithm, parameters, and key version with every ciphertext, wrapped key,
  token, and hash. Unknown or downgraded combinations fail closed.
- Compare MACs, tags, and tokens with a constant-time library function. Never
  accept a missing signature or an attacker-selected algorithm.
- Take all security randomness from the OS CSPRNG. Tokens, session IDs, reset
  secrets, and nonces need at least 128 bits of entropy; never seed from time, PID,
  or user input.
- Do not invent primitives, modes, handshakes, or token formats. Compose reviewed
  libraries and standards. [064 Cryptography](papers/cross-cutting/064-cryptography.md),
  [127 Randomness and Token Generation](papers/primitives/127-randomness-and-token-generation.md)

## Select by purpose

| Purpose | Default | Avoid | Decision notes |
| --- | --- | --- | --- |
| Data at rest or in a message | AES-256-GCM or ChaCha20-Poly1305 through a reviewed AEAD API | ECB, unauthenticated CBC/CTR, custom XOR schemes | Version the format and authenticate context. |
| Random-nonce-only context | XChaCha20-Poly1305 | Random-nonce GCM at high volume | Check library and provider support. |
| Password verification | Argon2id, tuned to about 50-100 ms on production hardware | Fast hashes, shared salt, composition rules | Store the PHC string; rehash on successful login. Paper 064 gives floor parameters and fallbacks. |
| Keyed integrity | HMAC-SHA-256 or an AEAD tag | `hash(secret \|\| message)` | Length extension breaks naive constructions. |
| Key derivation | HKDF-SHA-256 extract-then-expand with distinct purpose labels | Plain hashing of a master secret | Salt low-entropy input and keep labels unique. |
| Signatures | Ed25519, RSA-PSS, or ECDSA P-256 with strict nonce handling | RSA PKCS#1 v1.5 for new work, `alg: none` | Canonicalize signed bytes and pin accepted algorithms. |
| Field-level confidentiality | Envelope AEAD with a per-tenant or per-record DEK | Deterministic encryption without a recorded trade-off | Accept the query and index limitations explicitly. |
| Transport | TLS 1.2 minimum, TLS 1.3 preferred, full validation | Disabled certificate checks, plaintext internal hops | See the certificate section below. |

Paper 064 sections 3, 7, 15, and 16 carry the normative rules, failure modes, and
verification for these choices. Parameters are engineering defaults, not universal
constants.

## Ciphertext, keys, and rotation

A durable record needs at least: format version, algorithm, key ID, nonce, the
AAD fields needed to reconstruct context, ciphertext, and tag. Store the DEK wrapped
by a KEK held in a KMS or HSM; keep plaintext DEKs only in bounded process memory.
Design KMS outage behavior explicitly: writes fail closed, while cached DEK reads
need a stated staleness and retry contract.

Rotation needs overlapping validity: new writes use the new version while old
versions still verify or decrypt until consumer lag, retained messages, and backup
horizons expire. Rehearse rotation under load, measure revocation propagation, and
test restore against current key state. A deleted KMS key can make a valid backup
unrecoverable. [063 Secrets Management](papers/cross-cutting/063-secrets-management.md),
[076 Backup](papers/cross-cutting/076-backup.md), [077 Restore](papers/cross-cutting/077-restore.md)

## TLS, certificates, and identity

Validate the full chain to a trusted root, validity windows, key usage, and hostname
on every client connection. Never disable verification for an internal endpoint;
add an internal CA instead. Private roots stay out of public trust stores.

Automate renewal from about two-thirds of certificate lifetime with alerts at fixed
offsets, and prove long-lived processes reload renewed material without restart.
mTLS supplies workload identity, which authorization must still consume per
request: a valid client certificate alone grants nothing. Prefer short-lived
certificates over unenforced revocation. Pin only when a tested backup pin and an
emergency replacement path exist. [065 TLS/PKI](papers/cross-cutting/065-tls-pki.md)

## Migration and evidence

Treat a cipher, key, or token change as an expand-contract migration: dual readers,
new writers, resumable re-encryption with reconciliation, a verified rollback
boundary, then retirement of the old path. Test tampered ciphertext, wrong AAD,
wrong key version, unknown algorithm, nonce reuse paths, rotation under load, and
restore with the keys required to read the data. Cryptographic libraries may
provide algorithm correctness; your tests must prove correct use.

Do not claim secure memory erasure unless the language runtime and operating
system actually provide it. Do not present storage encryption as protection from a
compromised application process.
