# Safe change plan: exact product pricing and lifecycle deletion

Mode inference: **Change**. No existing schema, currency policy, or repository was supplied; this is a repository-aware design contract with pending migration proof, not a claim that a migration ran.

## Papers consulted

- `data-storage` papers 020 Money/Numeric Precision, 022 Database Constraints, 026 Data Integrity, 032 Soft Delete/Hard Delete, and 033 Data Lifecycle.
- Worked example `worked-example-product-pricing-schema.md` — exact money, partial uniqueness, default scope, purge, and checks.

The skill recommends `security-privacy`, `production-operations`, and `migration-evolution` for sensitive deletion, recovery evidence, and existing-schema evolution. Those companions were not loaded; privacy/backup/rollout proof remains a gate.

## Assumptions and unanswered questions

- **A1:** Price is non-negative and currently USD with two decimal places. If multiple currencies or three-decimal currencies are supported, `currency_code` and an explicit per-currency exponent must be stored with every amount; a bare number is not enough.
- **A2:** “Never really deleted” means recoverable for 90 days, not retained forever. If retention is longer, define capacity, legal hold, and privacy deletion policy explicitly.
- **A3:** Product SKU is the business uniqueness key and a soft-deleted SKU may be recreated. If restore must win over recreate, change the conflict policy and expose a deterministic restore error.
- **Unknown:** deployed database, current `products` columns/indexes, readers, reports, search/cache copies, and existing clients are unavailable.

## Decision

Reject `FLOAT`. Use either a centrally owned integer-minor-unit money type (`BIGINT amount_minor` plus `currency_code`) or, under the single-USD assumption, exact `NUMERIC(12,2)` with a non-negative check. Never parse, calculate, or serialize price through binary floating point. Put currency/scale, rounding, overflow, and serialization rules at one boundary. Use `deleted_at` (and actor/reason if audit requires it), not a boolean with no timestamp, so lifecycle and retention are explicit.

## Proposed schema and enforcement

```text
products
  price_amount_minor BIGINT NOT NULL CHECK (price_amount_minor >= 0)
  price_currency     CHAR(3) NOT NULL
  deleted_at         timestamptz NULL
  deleted_by         stable actor ID NULL
  deletion_reason    bounded enum/text NULL
  version             BIGINT NOT NULL
```

For a strictly single-currency existing table, `NUMERIC(12,2) NOT NULL CHECK (price >= 0)` is a valid smaller migration, but confirm the maximum and future currency policy first. Store UTC timestamps and define whether price history is mutable; if invoices rely on historical price, snapshot the exact amount/currency in the immutable order/ledger record rather than recomputing from the product.

Add a partial unique index on the live business key, for example `(tenant_id, sku) WHERE deleted_at IS NULL`, after checking normalization/collation. Every normal read, list, search, report, and cache key excludes deleted rows by default. Explicit admin restore/recovery paths opt in, require authorization, and use a version/conditional transition. Restore colliding with a live SKU fails deterministically; it must not silently overwrite.

## Rule-to-decision map

| Rule | Decision | Enforcement point | Verification |
|---|---|---|---|
| Exact money (MUST) | BIGINT minor units + currency, or exact NUMERIC under A1; never FLOAT | Schema/type boundary | 0.10 round trip, JPY/KWD fixtures if applicable, max/overflow tests |
| Non-negative/range invariant | DB check and wider intermediate arithmetic | Database constraint and money type | Direct DB insert bypassing app rejects negative/overflow values |
| Live uniqueness | Partial unique index with tenant/normalization scope | Database | Concurrent duplicate create; recreate-after-soft-delete; restore conflict |
| No deleted leakage | Default repository predicate; explicit audited recovery scope | Repository/query layer | Every read/report/search/cache path and cross-tenant test |
| Retention/purge | State-driven job: soft-delete → eligible → purged; pause on legal hold; cascade derived copies | Scheduled purge worker plus audit | Idempotent dry-run/actual counts; interrupted/re-run and derived-store reconciliation |
| Authority/history | Product row owns current catalog state; orders/invoices snapshot historical value | Domain schema and write transaction | Historical invoice unchanged after product edit/delete |

## Failure modes and migration

FLOAT causes representational drift in totals and equality/reconciliation. A global two-decimal assumption can misprice JPY or truncate KWD. Application-only uniqueness races under concurrency. A boolean delete flag leaks rows, creates uniqueness conflicts, and provides no purge lifecycle. “Never delete” creates unbounded growth and may violate deletion obligations. Derived search/cache rows require invalidation, rebuild, and purge linkage; never remove the only source needed to rebuild them.

Inventory deployed readers, reports, imports, jobs, indexes, and derived stores. Apply an additive expand-migrate-contract sequence: add nullable staging columns/constraints, backfill in resumable idempotent chunks without overwriting newer changes, dual-read/verify, switch the writer, enforce non-null/check/index constraints, observe through rollback, then remove legacy fields only when usage is zero. Code rollback does not undo migrated rows; define forward repair.

## Verification status

Schema introspection, query-plan checks, precision tests, concurrent constraint tests, restore/purge drills, privacy deletion, and client compatibility are **unrun**. Do not claim completion until direct database bypasses, 10,000-row precision/reconciliation, live/soft-delete/restore/purge flows, tenant filters, derived-store cleanup, and mixed-version migration checks pass.

