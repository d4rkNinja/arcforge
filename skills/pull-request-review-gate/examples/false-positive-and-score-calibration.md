# False-Positive and Score Calibration

## Example A — Verified false positive

### Review subject

The exact current diff parses a query parameter and passes it through
`normalizeLimit`. The helper clamps every finite value to 1 through 100 and
maps non-finite values to 100. Fresh exact-head tests cover oversized, negative,
and non-numeric values.

### Allegation

> The user-controlled query limit is unbounded.

### Trace

`request value → numeric parse → normalizeLimit → 1..100 → bounded query`

The call path and boundary tests disprove the alleged unbounded behavior.

### Disposition

- Classification: **Verified false positive**
- Remaining unknown: none material
- Deduction: 0
- Verdict effect: none
- Score with no other findings: 100/100
- Recommendation/action: APPROVE / APPROVE

Do not request an inline rewrite merely to make the scanner understand the
helper.

## Example B — Likely false positive with a decisive gap

### Review subject

Visible code passes SQL text with a `$1` placeholder and the user value as a
separate wrapper argument. The wrapper and database-driver semantics are not
available.

### Allegation

> The user value is concatenated into SQL and allows injection.

### Trace

The visible placeholder shape is strong counter-evidence. It does not prove that
the unavailable wrapper preserves parameter binding.

### Disposition

- Classification: **Likely false positive**
- Remaining unknown: wrapper/driver binding behavior
- Evidence needed: inspect the wrapper and driver version or run an exact-head
  injection-boundary test
- Deduction: 0 because no defect is confirmed
- Score: N/A because the remaining security evidence is decisive
- Recommendation/action: INSUFFICIENT EVIDENCE / COMMENT

Do not classify this as confirmed injection. Do not classify it as verified
false positive.

## Example C — Confirmed Critical plus High

### Roots

1. Critical: the resource-owner tenant authorization check was removed and a
   fresh cross-tenant test returns another tenant's object.
2. High: a bearer credential is written to application logs.

The failing authorization test corroborates root 1; it is not a third root.

### Fixes

- Restore actor/action/resource/tenant authorization at the owning boundary and
  pass direct cross-tenant negative tests.
- Remove credential emission, use allowlisted metadata, inspect affected sinks,
  and follow the repository's credential-exposure response policy.

### Decision and score

```text
C=1, H=1, M=0, L=0
raw = 100 - 40 - 20 = 40
floor = 40
Critical ceiling = 39
final = 39
```

- Recommendation/action: DO NOT APPROVE / REQUEST CHANGES
- Score: 39/100

The score is derived from confirmed roots only and cannot waive either blocker.

## Example D — Confirmed blocker plus stale decisive evidence

The exact current diff proves a Critical authorization regression, so the
recommendation remains `DO NOT APPROVE` and the suggested action remains
`REQUEST CHANGES`. Required regression checks ran only on an older head.

- Known blocker: confirmed and sufficient to reject approval
- Check state: decisive and stale
- Recommendation/action: DO NOT APPROVE / REQUEST CHANGES
- Final score: N/A

Do not replace the known blocker verdict with `INSUFFICIENT EVIDENCE`, and do
not publish 39/100 or any other numeric final score until decisive evidence is
current for the exact candidate.
