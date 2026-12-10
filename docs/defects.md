# Defect reports

Environment for every defect below: desktop Chromium (Playwright 1.65.1, headless and headed), 10 Dec 2026, live site https://practicesoftwaretesting.com and live API https://api.practicesoftwaretesting.com. Longer reports with full evidence live in `docs/defects/`.

## Defect: a new search does not re-apply the selected sort
- **Where:** the catalogue page (UI), after sorting then searching
- **Environment:** Chromium 1.65.1, 10 Dec 2026, https://practicesoftwaretesting.com
- **Steps to repeat:** 1. Open the catalogue. 2. Sort by "Price (Low - High)". 3. Search `hammer`. 4. Do not re-select the sort.
- **Expected:** every result matches the term and the prices are non-decreasing (source: assumption A3, Q3 unanswered by the PO, and the brief's sort requirement R5; ties not asserted per A21)
- **Actual:** results match the term but appear in the unsorted default order ($13.41, $12.58, $11.48, $11.14, $20.14, $18.63). Re-selecting the sort fixes the order. The API sorts correctly in all four directions (M2, 12 of 12 runs), so the defect is in the UI.
- **Evidence:** `tests/m1-sort-applies-to-new-search.spec.ts` (marked `test.fail()`), reproduced 4 times; Day 18 hand observation; traces under `test-results/`
- **Severity:** medium — wrong order, not wrong products, and a workaround exists (re-select the sort)
- **Detail:** `defects/DEFECT-01.md`

## Defect: search misses products whose names contain the term
- **Where:** `GET /products/search` (API; the UI shows the same results)
- **Environment:** direct API calls and the UI, 10 Dec 2026, https://api.practicesoftwaretesting.com
- **Steps to repeat:** 1. `GET /products` and confirm `Sledgehammer` and `Tape Measure 7.5m` exist. 2. `GET /products/search?q=hammer`. 3. `GET /products/search?q=Tape Measure 7.5m`.
- **Expected:** "hammer" returns `Sledgehammer` (its name contains it), and the exact full name returns the product (source: the PO's Day 19 answer, "Does search match part of a name? Yes, anywhere in the name" — not an assumption)
- **Actual:** `q=hammer` returns 6 products, `Sledgehammer` missing; the exact name `Tape Measure 7.5m` returns 0 results; any term containing a numeric token like `7.5m` matches nothing. The search matches word prefixes, not anywhere in the name.
- **Evidence:** API responses captured 10 Dec; `tests/m7-m13-search-accuracy.spec.ts` (M7, `test.fail()`) and `tests/m8-partial-uppercase.spec.ts` (M8, `test.fail()`): mid-name substring "on P" fails to find "Combination Pliers"
- **Severity:** high — products that cannot be found by terms in their own names cannot be bought through search
- **Detail:** `defects/DEFECT-02.md`

## Defect: a spaces-only search shows "no products found" instead of the full catalogue
- **Where:** the catalogue page search box (UI) and `GET /products/search` (API)
- **Environment:** Chromium 1.65.1, 10 Dec 2026, https://practicesoftwaretesting.com
- **Steps to repeat:** 1. Open the catalogue. 2. Type three spaces in the search box. 3. Click Search.
- **Expected:** the spaces are ignored, so the search behaves as empty and shows the full catalogue (source: the PO's Day 19 answers — an empty search shows the full catalogue, and spaces at the start or end are ignored)
- **Actual:** "There are no products found." The UI sends `q="   "` untrimmed; the API answers 200 with zero products. Padded real terms work (`q="  hammer  "` returns the same 6 as `q=hammer`), which isolates the failure to the all-spaces case.
- **Evidence:** `tests/m14-empty-search.spec.ts` (marked `test.fail()`); API probe responses from 10 Dec
- **Severity:** medium — an easy-to-type input shows a false empty catalogue
- **Detail:** `defects/DEFECT-03.md`

## Defect: the UI pagination offers 5 of 6 pages; five products are unreachable
- **Where:** the catalogue page pagination (UI)
- **Environment:** Chromium 1.65.1, 10 Dec 2026, https://practicesoftwaretesting.com
- **Steps to repeat:** 1. Open the catalogue. 2. Note the pagination: buttons 1 to 5, prev and next arrows. 3. Walk pages 1 to 5 (45 products). 4. From page 5, click the next arrow.
- **Expected:** the pagination offers every page, and all 50 products are reachable (source: A11, the count agrees with the API, backed by the brief's "accurate"; the API reports `total: 50`, `last_page: 6`, `per_page: 9`)
- **Actual:** the next arrow does nothing (clicked twice, grid unchanged, force-click included). Five products are unreachable: Cordless Drill 12V ($46.50), Cordless Drill 24V ($66.54), Random Orbit Sander ($100.79), Cordless Drill 18V ($119.24), Cordless Drill 20V ($125.23). Three of them are priced over $100, which is also the population the risk-7 slider question was about.
- **Evidence:** the page walk with change detection (`scripts/probe-page6.ts`): 45 of 50 unique; the API's page 6 contents; the failed M10 automated run (45 vs 50)
- **Severity:** high — wrong products by omission: a browsing shopper can never see or buy those five, and they include the dearest items in the catalogue
- **Detail:** `defects/DEFECT-04.md`

## Defect: search without `q` returns 200 with an empty set, not a validation error
- **Where:** `GET /products/search` (API)
- **Environment:** direct API call, 10 Dec 2026, https://api.practicesoftwaretesting.com
- **Steps to repeat:** 1. Call `GET /products/search` with no `q` parameter.
- **Expected:** a 4xx validation error (source: the API documentation, which marks `q` as required)
- **Actual:** HTTP 200 with `{"data":[],"total":0}`. No server error and a parseable body, so the robustness expectation holds; the documented contract does not.
- **Evidence:** the response captured 10 Dec (M20, run by hand, recorded in `docs/test-plan.md` section 8)
- **Severity:** low — a contract deviation with no shopper impact

## Index

| ID | Title | Severity | Status |
|----|-------|----------|--------|
| DEFECT-01 | Sort not re-applied after a new search (UI) | Medium | Open, reproduced 4x |
| DEFECT-02 | Search misses matching products (substring and full-name) | High | Open, reproduced |
| DEFECT-03 | Spaces-only search shows no products | Medium | Open, confirmed |
| DEFECT-04 | Pagination offers 5 of 6 pages; five products unreachable | High | Open, confirmed |
| DEFECT-05 | Missing `q` returns 200, not a validation error | Low | Open, minor |
