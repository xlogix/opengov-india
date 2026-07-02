# Data Foundation - Test Plan

See the [Testing](../../AGENTS.md#testing) conventions.

## What to test

The normalization correctness and the ETL's reconciliation are load-bearing: if
dates, money, or identity are wrong, every downstream signal and agent claim is
wrong. Lock those down hard.

## Unit / component

- Date parser: every observed format parses correctly; ambiguous and invalid
  inputs return null, never epoch 0.
- Money parser: `₹`, commas, spaces, and empty values handled; output is integer
  minor units or null.
- Text cleaner: HTML entities decoded, whitespace collapsed.
- Identity canonicalizer: known org/bidder name variants collapse to one key; raw
  value preserved.

## Integration

- ETL reconciliation: post-load row counts match source minus expected dedup;
  parse-failure counts are within audited bounds and logged.
- Idempotency: a second ingest of the same file changes nothing.
- Read API: filters, full-text search, pagination, and stable sort return correct
  results against a seeded slice; get-tender returns awards/documents/corrigenda.

## Manual verification

- Run the full ingest on the real DBs; spot-check a handful of tenders end to end
  against their source rows and detail URLs.
- Load the frontend against the API and confirm the dashboard, detail, and
  timeline match the source data.
