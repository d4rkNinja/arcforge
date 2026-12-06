# Calibration: a clean changeset

## Input artifact

A pull request adds a tenant-scoped uniqueness constraint to `users`:

```sql
CREATE UNIQUE INDEX CONCURRENTLY users_tenant_email_key ON users (tenant_id, lower(email))
  WHERE deleted_at IS NULL;
```

The API maps the resulting unique violation to a 409 with a stable error code. The
migration creates the index concurrently, validates it, and only then makes it the
authoritative duplicate check. Tests cover duplicate create, duplicate across two
tenants, soft-deleted reuse, and the 409 response. The PR description states the
base and head commits and links a run of the full suite on that head.

## Applicable requirements

- Tenant isolation: the same email is legal in different tenants.
- Race safety: the database constraint, not a pre-check, decides duplicates.
- Compatibility: old application versions must tolerate the new 409 and the index.
- Migration safety: no long write lock on the live table.
- Recovery: a failed concurrent index build leaves no invalid authoritative index.

## Expected findings

None blocking. One non-blocking observation is reasonable: the conflict response
should not echo whether the email exists in another tenant.

## Supporting evidence

The constraint expression matches the lookup predicate, the duplicate test would
fail without it, the cross-tenant test would fail with a global unique index, the
soft-delete predicate is exercised, and the concurrent build avoids a write lock.
The mixed-version test covers an old writer that still pre-checks.

## False-positive candidates

- "Missing validation": the API validates syntax; the database owns the race.
- "Race condition in check-then-insert": the authoritative unique index closes it.
- "Migration will lock the table": `CONCURRENTLY` plus a separate validation step.
- "409 leaks account existence": dismissed only if the message is generic; verify it.

## Severity and decision

No Critical, High, Medium, or Low defect established. **Verdict: APPROVE** within
the reviewed scope, with the generic-error observation noted. A clean candidate
does not need invented findings to look rigorous.

## Deterministic checks

- Schema diff contains the expected index and predicate.
- Duplicate and cross-tenant tests pass; each fails if the index is removed.
- Old-version writer test passes during coexistence.
- The claimed CI run is bound to the exact head, not merely the branch.
