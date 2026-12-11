# Defect reports

Environment for every defect below: desktop Chromium (Playwright 1.65.1, headless and headed), 10 Dec 2026, live site https://practicesoftwaretesting.com and live API https://api.practicesoftwaretesting.com. Longer reports with full evidence live in `docs/defects/`.

---

## Defect: a new search does not re-apply the selected sort
- **Where:** the catalogue page (UI), after sorting then searching
- **Environment:** Chromium 1.65.1, 10 Dec 2026, https://practicesoftwaretesting.com
- **Steps to repeat:** 1. Open the catalogue. 2. Sort by "Price (Low - High)". 3. Search `hammer`. 4. Do not re-select the sort.
- **Expected:** every result matches the term and prices are non-decreasing (source: assumption A3, Q3 unanswered by the PO, and the brief's sort requirement R5; ties not asserted per A21)
- **Actual:** results match the term but appear in the unsorted default order ($13.41, $12.58, $11.48, $11.14, $20.14, $18.63). Re-selecting the sort fixes the order. M2 confirms the API sorts correctly in all four directions across all pages (3 of 3 repeat runs), so the defect is in the UI.
- **Evidence:** `tests/m1-sort-applies-to-new-search.spec.ts` (marked `test.fail()`), reproduced 3 times automated and once by hand on Day 18; `test-results/` traces
- **Severity:** medium — wrong order, not wrong products, and a workaround exists (re-select the sort)
- **Detail:** `defects/DEFECT-01.md`

---

## Defect: search misses products whose names contain the term
- **Where:** `GET /products/search` (API; the UI shows the same results)
- **Environment:** direct API calls and the UI, 10 Dec 2026, https://api.practicesoftwaretesting.com
- **Steps to repeat:** 1. `GET /products` and confirm `Sledgehammer` and `Tape Measure 7.5m` exist. 2. `GET /products/search?q=hammer`. 3. `GET /products/search?q=Tape%20Measure%207.5m`.
- **Expected:** "hammer" returns `Sledgehammer` (its name contains it), and the full name returns the product (source: the PO's Day 19 answer, "Does search match part of a name? Yes, anywhere in the name" — not an assumption)
- **Actual:** `q=hammer` returns 6 products, `Sledgehammer` missing; the full name `Tape%20Measure%207.5m` returns 0 results. Any term containing a numeric token like `7.5m` matches nothing. The behaviour is consistent with matching word prefixes only.
- **Evidence:** API responses captured 10 Dec; `tests/m7-m13-search-accuracy.spec.ts` (M7 marked `test.fail()`); `tests/m8-partial-uppercase.spec.ts` (M8 marked `test.fail()`): mid-name substring "on P" does not find "Combination Pliers"
- **Severity:** high — products that cannot be found by terms in their own names cannot be bought through search
- **Detail:** `defects/DEFECT-02.md`

---

## Defect: a spaces-only search shows "no products found" instead of the full catalogue
- **Where:** the catalogue page search box (UI) and `GET /products/search` (API)
- **Environment:** Chromium 1.65.1, 10 Dec 2026, https://practicesoftwaretesting.com
- **Steps to repeat:** 1. Open the catalogue. 2. Type three spaces in the search box. 3. Click Search.
- **Expected:** the spaces are ignored, so the search behaves as empty and shows the full catalogue (source: the PO's Day 19 answers — an empty search shows the full catalogue, and spaces at the start or end are ignored; applying both to a spaces-only term is my reading of the two answers together)
- **Actual:** "There are no products found." The UI sends `q="   "` untrimmed; the API answers 200 with zero products. Padded real terms work (`q="  hammer  "` returns the same results as `q=hammer`), which isolates the failure to the all-spaces case.
- **Evidence:** `tests/m14-empty-search.spec.ts` (marked `test.fail()`); API probe responses from 10 Dec
- **Severity:** medium — an easy-to-type input shows a false empty catalogue
- **Detail:** `defects/DEFECT-03.md`

---

## Defect: pagination showed 5 of 6 pages on Day 19; five products were unreachable
- **Where:** the catalogue page pagination (UI)
- **Environment:** Chromium 1.65.1, 10 Dec 2026, https://practicesoftwaretesting.com
- **Steps to repeat (as observed on Day 19):** 1. Open the unfiltered catalogue. 2. Walk pages 1 to 5 via the numbered buttons (45 products found). 3. From page 5, click the next arrow.
- **Expected:** all products are reachable and the UI count agrees with the API total (source: assumption A11, Q11 unanswered by the PO, and the brief's "accurate")
- **Actual (Day 19):** the UI showed only buttons 1 to 5; the next arrow did nothing from page 5 (clicked twice, grid unchanged). Five products were unreachable: Cordless Drill 12V ($46.50), Cordless Drill 24V ($66.54), Random Orbit Sander ($100.79), Cordless Drill 18V ($119.24), Cordless Drill 20V ($125.23). Three of them cost over $100.
- **Current state:** no longer reproducible. Later on 10 Dec the catalogue changed (total 51, all six page buttons now visible, page 6 reachable). The sixth page holds an injected test product "Test Product 1796898315855". The original five unreachable products are likely now accessible via page 5 or 6.
- **Evidence:** Day 19: scripted probe `scripts/probe-page6.ts` (45 of 50, next arrow unchanged twice); API page-6 contents. Current: screenshot `docs/evidence/d04-pagination-current.png` showing page 6 active with six numbered buttons
- **Severity:** high at the time of observation; no longer reproducible. The appearance and disappearance of the defect without a known fix is itself a release risk (the site stands in for the release, A2).
- **Detail:** `defects/DEFECT-04.md`

---

## Defect: search without `q` returns 200 with an empty set, not a validation error
- **Where:** `GET /products/search` (API)
- **Environment:** direct API call, 10 Dec 2026, https://api.practicesoftwaretesting.com
- **Steps to repeat:** 1. Call `GET /products/search` with no `q` parameter.
- **Expected:** a 4xx validation error (source: the API documentation, which marks `q` as required)
- **Actual:** HTTP 200 with `{"data":[],"total":0}`. No server error and a parseable body, so robustness holds; the documented contract does not.
- **Evidence:** response captured 10 Dec (M20, run by hand, recorded in `docs/test-plan.md` section 8)
- **Severity:** low — a contract deviation with no shopper impact

---

## Defect: the search box empties after a search
- **Where:** the catalogue page search box (UI)
- **Environment:** Chromium 1.65.1, 10 Dec 2026, https://practicesoftwaretesting.com
- **Steps to repeat:** 1. Open the catalogue. 2. Search `hammer`. 3. Look at the search box.
- **Expected:** the term stays in the box so the shopper can edit it (source: assumption A8, Q8 unanswered by the PO)
- **Actual:** the box is empty while the heading reads "Searched for: hammer" and the sub-heading "6 products found for 'hammer'"
- **Evidence:** C1, run by hand, recorded in `docs/test-plan.md` section 8; screenshot `docs/evidence/c1-empty-search-box.png`
- **Severity:** low — the shopper has to retype the term, and nothing is lost

---

## Index

| ID | Title | Severity | Status |
|----|-------|----------|--------|
| DEFECT-01 | Sort not re-applied after a new search (UI) | Medium | Open, reproduced 3x automated + 1 by hand |
| DEFECT-02 | Search misses matching products (substring and full-name) | High | Open, reproduced |
| DEFECT-03 | Spaces-only search shows no products | Medium | Open, confirmed |
| DEFECT-04 | Pagination showed 5 of 6 pages on Day 19; five products unreachable | High | No longer reproducible; catalogue changed same day |
| DEFECT-05 | Missing `q` returns 200, not a validation error | Low | Open, minor |
| DEFECT-06 | Search box empties after a search | Low | Open, expected result is an assumption (Q8) |
| DEFECT-07 | Sorting by price,asc produces duplicate product ids across pages | High | Open, confirmed in CI Day 20 (60 unique of 64 total; catalogue grew through injected test data) |
