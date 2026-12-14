# Capstone: Toolshop release 2.4 — product search, filter and sort

QA capstone for the Tana QA Bootcamp. This repo contains the test plan, automated tests and defect reports for the Toolshop product-search, filter and sort feature.

## How to run the tests

```bash
npm ci
npx playwright install chromium
cp .env.example .env   # URLs are already set; no changes needed
npm test
```

Expected output: **28 passed**, including 5 expected failures (see Known defects below).

## What the suite covers

| File | Scenario | What it checks |
|------|----------|----------------|
| `m1-sort-applies-to-new-search.spec.ts` | M1 | The selected sort applies after a new search (UI) |
| `m2-sort-both-directions.spec.ts` | M2 ×4 | Name and price sort, both directions, all pages (API) |
| `m3-m6-m12-filter-count-combined.spec.ts` | M3, M6, M12 | Category filter vs API, UI count vs API total, combined filters (UI + API) |
| `m4-price-bounds.spec.ts` | M4, M15, M16 | Price filter inclusive bounds, one cent outside, min equals max (API) |
| `m7-m13-search-accuracy.spec.ts` | M7, M13 | Search finds products by full name; every result matches the term (API) |
| `m8-partial-uppercase.spec.ts` | M8a, M8b, M8c | Prefix search, uppercase search, mid-name substring (UI) |
| `m9a-special-characters.spec.ts` | M9a ×9 | Special characters are plain text, never wildcards (API) |
| `m14-empty-search.spec.ts` | M14 | Spaces-only search shows the full catalogue (UI) |
| `m22-padded-term.spec.ts` | M22 | A padded term returns the same results as an unpadded one (UI) |
| `smoke.spec.ts` | — | The home page loads |

All expected values come from the live API at test time. No product id, count or price is hard-coded.

The `scripts/` folder contains only `check.ts` (the setup check). Probe scripts used during investigation were removed after testing.

## What the suite does not cover

- **M5** (inverted price range), **M9b** (nonsense term), **M17** (single-character search), **M20** (search without `q`) — run by hand; results in `docs/test-plan.md` section 8
- **M18, M19, M21** — not run, by decision (three scenarios within the hold threshold)
- **S1–S7, C1** — should-test and manual checks; C1 run by hand (DEFECT-06)
- One browser only (desktop Chromium); no mobile, no cross-browser
- No load testing; accessibility covered through four visible criteria only

## Known defects (expected failures)

The five tests marked `test.fail()` reproduce confirmed defects. When a defect is fixed, Playwright reports an unexpected pass — remove the mark at that point.

| Test | Defect | What it fails on | Expected result source |
|------|--------|-----------------|------------------------|
| M1 | DEFECT-01 | Sort not re-applied after a new search (UI) | Assumption A3, Q3 unanswered |
| M7 | DEFECT-02 | Full-name search "Tape Measure 7.5m" returns 0 results | PO answer: matches anywhere in the name |
| M8c | DEFECT-02 | Mid-name substring does not find the product | PO answer: matches anywhere in the name |
| M14 | DEFECT-03 | Spaces-only search shows "no products found" | PO answer: spaces at start/end are ignored |
| M2 price,asc | DEFECT-07 | Sorting by price ascending produces duplicate product ids across pages | A11 (Q11), brief R6 — shared catalogue has grown through injected test data |

Full defect reports: `docs/defects.md`. Test plan, risk table, assumptions and release criteria: `docs/test-plan.md`.

## Docs

| File | Contents |
|------|----------|
| `docs/test-plan.md` | Full test plan: scope, risks, scenarios, results (section 8) |
| `docs/release-recommendation.md` | Release recommendation with evidence |
| `docs/defects.md` | Defect reports with steps, evidence and severity |
| `docs/defects/DEFECT-01.md` – `DEFECT-07.md` | Extended evidence for each defect |
| `docs/evidence/` | Screenshots: C1 (empty search box), DEFECT-04 (pagination) |
| `docs/ai-log.md` | Every AI prompt, what it raised, what I changed |
