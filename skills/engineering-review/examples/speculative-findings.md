# Calibration: separating confirmed findings from speculation

## Input artifact

A change adds a cache-aside read to a document service:

```js
const key = \`doc:\${tenantId}:\${docId}\`;
const cached = await cache.get(key);
if (cached) return JSON.parse(cached);
const doc = await db.query("SELECT * FROM documents WHERE tenant_id = $1 AND id = $2", [tenantId, docId]);
await cache.set(key, JSON.stringify(doc), { ttlSeconds: 300 });
return doc;
```

The update path writes the document row and does not touch the cache. The cache
stores the full document, including its ACL fields. The artifact, base, and head
are supplied, and the diff is complete.

## Candidate findings and dispositions

1. **"Cache stampede will take down the database."**
   Disposition: hypothesis, not confirmed. No synchronized expiry pattern,
   request-rate model, or measured miss storm is shown. The concern is plausible
   but needs evidence: a load test with aligned TTLs and the observed source QPS.
   Keep as an evidence gap, unscored.

2. **"SQL injection through the cache key."**
   Disposition: false positive. The query is parameterized; the key is built from
   a tenant identifier supplied by authenticated server state and a document ID
   that is validated as a UUID before use. String interpolation into a cache key
   is not SQL. Verified by reading the call path and the parameter binding.

3. **"Stale authorization data after an ACL update."**
   Disposition: confirmed, High. The cached value contains ACL fields with a
   300-second TTL, and the update path does not invalidate the key. A user removed
   from a document can continue to receive the cached copy, and any downstream
   check that trusts the cached ACL inherits the stale decision. The failure
   scenario is concrete: revoke access, read within the TTL, observe the old ACL.
   Correction: invalidate or version the key on ACL change, and re-check current
   authorization at the resource owner before serving protected content.
   Verification: a test that revokes then reads immediately, plus a mixed-version
   test where an old writer does not invalidate.

## Severity rationale

Only finding 3 has a demonstrated failure path affecting a protected resource.
Finding 1 remains a performance risk without measurements. Finding 2 is disproved
by the actual code path. Do not assign deductions to 1 or 2.

## Decision

**Verdict: DO NOT APPROVE / REQUEST CHANGES** for finding 3. The score, if the
repository's rubric is applied, is governed by the High ceiling; the speculative
items do not change it. The evidence gap for finding 1 is reported separately.

## Deterministic checks

- Parse the complete diff and confirm the update path has no cache mutation.
- Exercise revoke-then-read within the TTL.
- Exercise the same sequence across mixed application versions.
- Confirm the query parameter binding and the UUID validation for the key.
