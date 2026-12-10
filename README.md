# Capstone: Toolshop release 2.4 — product search, filter and sort

QA capstone for the Tana QA Bootcamp. This repo contains the test plan, automated tests and defect reports for the Toolshop product-search, filter and sort feature.

## How to run the tests

```bash
npm install
npx playwright install chromium
cp .env.example .env   # URLs are already set; no changes needed
npm test
```

Expected output: **23 passed**, including 4 expected failures (see Known defects below).

## What the suite covers

| File | Scenario | What it checks |
|------|----------|----------------|
| `m1-sort-applies-to-new-search.spec.ts` | M1 | The selected sort applies after a new search (UI) |
| `m2-sort-both-directions.spec.ts` | M2 ×4 | Name and price sort, both directions, all pages (API) |
| `m4-price-bounds.spec.ts` | M4, M15, M16 | Price filter inclusive bounds, one cent outside, min equals max (API) |
| `m7-m13-search-accuracy.spec.ts` | M7, M13 | Search finds products by full name; every result matches the term (API) |
| `m8-partial-uppercase.spec.ts` | M8 | Partial and uppercase search (UI) |
| `m9a-special-characters.spec.ts` | M9a ×9 | Special characters are plain text, never wildcards (API) |
| `m14-empty-search.spec.ts` | M14 | Empty and spaces-only search shows the full catalogue (UI) |
| `m22-padded-term.spec.ts` | M22 | A padded term returns the same results as an unpadded one (UI) |
| `smoke.spec.ts` | — | The home page loads |

All expected values come from the live API at test time. No product id, count or price is hard-coded.

## What the suite does not cover

The following scenarios are not automated and are listed as not run or manual in `docs/test-plan.md`:

- **M3** (category filter equals the API set), **M6** (UI count vs API total), **M12** (combined search, category and price) — not run, out of time. These are untested risks in the release recommendation: a category filter hiding products (risk 3, Medium/High), a UI count disagreeing with the API (risk 5, Medium/High), and the combined search+filter+sort path (risk 2, High/Medium)
- **M10** (untouched catalogue walk) — observed by hand; the automated spec was removed because the numbered-button walk cannot detect a page the UI does not offer
- **M5, M9b, M17, M20** — run by hand, results recorded in `docs/test-plan.md` section 8
- **S1–S7, C1** — should-test and manual checks, C1 run by hand
- **M18, M19, M21** — not run by decision; three scenarios within the hold threshold
- One browser only (desktop Chromium); no mobile, no load testing, accessibility covered only through four visible criteria (see `docs/test-plan.md` section 2)

## Known defects (expected failures)

The four tests marked `test.fail()` reproduce confirmed defects. When a defect is fixed, Playwright will report an unexpected pass: remove the mark at that point.

| Test | Defect | What it does | Expected result source |
|------|--------|--------------|------------------------|
| M1 | DEFECT-01 | Sort not re-applied after a new search (UI) | Assumption A3, Q3 unanswered |
| M7 | DEFECT-02 | Full-name search "Tape Measure 7.5m" returns 0 results | PO answer: matches anywhere in the name |
| M8 | DEFECT-02 | Mid-name substring does not find the product | PO answer: matches anywhere in the name |
| M14 | DEFECT-03 | Spaces-only search shows "no products found" | PO answer: spaces at start/end are ignored |

Full defect reports: `docs/defects.md`. Test plan, risk table, assumptions and release criteria: `docs/test-plan.md`.

## Docs

| File | Contents |
|------|----------|
| `docs/test-plan.md` | Full test plan: scope, risks, scenarios, results (section 8) |
| `docs/defects.md` | Defect reports with steps, evidence and severity |
| `docs/defects/DEFECT-01.md` – `DEFECT-04.md` | Extended evidence for each defect |
| `docs/evidence/` | Screenshots: C1 (empty search box), DEFECT-04 (pagination) |
| `docs/ai-log.md` | Every AI prompt, what it raised, what I changed |
| `docs/day18-automation-choice.md` | Why these cases were automated and not others |
| `docs/day19-po-answers.md` | PO answers, assumption updates, build order |
