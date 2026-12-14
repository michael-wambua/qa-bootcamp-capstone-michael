# Test plan: Toolshop release 2.4, product search, filter and sort

Day 18 final draft. Sources: the product owner's brief, API documentation, and my assumptions, checked against the product owner's answers on Day 19 morning.

Source key: Brief, Docs (API documentation), Assumption A# (my judgement), Q# (question to the product owner). Nothing is a source because I saw the site do it. Observations are used only to word questions and to write defect reports.

## 1. Scope

The live site stands in for the release (A2, Q2). The recommendation is conditional if the product owner cannot confirm the match.

Behaviours tested, in risk order. Must-test first and in depth, through both UI and API:

- A new search re-applies the selected sort (risk 1).
- Search, filter and sort combined: match, range and order (risk 2).
- Price and category filters don't hide products that should show (risk 3).
- Price filter returns only in-range products, including both bounds (risk 4).
- UI count and pagination agree with the API total (risk 5).
- Search finds products, using names taken from the API at test time, including names with punctuation (risk 6).
- The slider default doesn't hide products over $100 (risk 7).
- Search and filter return only matching products (risk 8).
- Displayed prices equal API prices for the same query (risk 9).

Should test, fewer cases, automated if time allows (risks 10 to 15): state across pagination, multi-select, zero-results recovery, one timing check, clear-search, out-of-stock presentation. Also in the should-test tier: result count and active filters visible (R8). Risk 16 (search box keeps the term) is one manual check.

The API is the oracle: expected products, counts, prices and categories come from the API at test time. Nothing is hard-coded.

## 2. Exclusions

| Left out | Reason |
|----------|--------|
| Rental filter (`is_rental`) | The brief covers category and price only. Assumed out of scope (Q1) |
| Brand filter in depth | Not in the brief. Tested only as part of multi-select (risk 11) |
| Cart, checkout, payment, invoices | The brief covers finding products, not buying them |
| Product detail pages, related products, specs | Outside search, filter and sort. Only the displayed price is read (risk 9) |
| Login, registration, favorites, contact, reports | Unrelated to the feature |
| `/categories/tree` endpoint | Used only to find valid category slugs for test data |
| Load and stress testing | The brief asks for "quick", not capacity. One timing check covers it (risk 13) |
| Cross-browser and mobile layouts | No requirement names them. Three days, one browser (Chromium). Recorded as a gap in the recommendation |
| Accessibility | Not in the brief. "Easy to understand" is covered through the four criteria in A12 |
| Security testing beyond special characters | Not in the brief. One `%` and `'` search is included as a robustness check |
| Changing product data through the API (POST, PUT, DELETE) | The brief forbids changing the product, and it would alter the live catalogue |

## 3. Assumptions

| # | Assumption | Source | Check against |
|---|------------|--------|---------------|
| A1 | Brand is a filter in scope. Rental is out of scope | Assumption | Q1 |
| A2 | The live site matches release 2.4 | Brief, Assumption | Q2 |
| A3 | A selected sort applies to every new search | Assumption | Q3, unanswered by the PO on Day 19. Stays an assumption; the observed behaviour stays a suspected defect (M1) |
| A4 | All products show until the slider is moved, including those over $100 | Assumption | Q4 |
| A5 | Price bounds are inclusive at both ends | PO answer (Day 19): yes, both ends | Answered |
| A6 | Search matches product names only | Docs | Q6 |
| A7 | Out-of-stock products appear, marked "Out of stock" | Assumption | Q7 |
| A8 | The search term stays in the box after searching | Assumption | Q8 |
| A9 | Clearing the search clears only the term | Assumption | Q9 |
| A10 | An empty search shows the full catalogue. Leading and trailing spaces are ignored (the PO confirmed trimming, which I had not asked about) | PO answer (Day 19) | Answered |
| A11 | The UI count always equals the API total | Brief ("accurate"), Assumption | Q11 |
| A12 | "Quick" is within about 2 seconds under normal conditions (PO). No-results shows a clear message, never a blank page (PO). The remaining "easy to understand" criteria (count shown, filters visible, one-click reset) stay my assumption | PO answer (Day 19) + Assumption | Half answered |
| A13 | Search is case-insensitive (PO: capital letters don't matter) and matches any part of the name (PO: anywhere in the name) | PO answer (Day 19) | Answered |
| A14 | Different groups combine as AND (PO: search, category and price all apply together). OR within a group is still my assumption; the PO did not address multi-select within one group | PO answer (Day 19) + Assumption | Half answered |
| A15 | The default order is what the API returns with no `sort` | Assumption | Q14 |
| A16 | Both sort directions work: name A to Z and Z to A, price low to high and high to low | Assumption (brief silent) | Q15 |
| A17 | Sort persists across pagination (PO: sort applies to all results, not only the visible page). Search and filter persistence across pages is still my assumption | PO answer (Day 19) + Assumption | Half answered |
| A18 | If min is above max, the page shows a clear message or applies a defined fallback. It does not crash or show a blank page | Assumption | Q17, unanswered by the PO on Day 19. M5 stays a manual robustness probe |
| A19 | Requesting a page beyond the last returns an empty result or a clear error, never a server error | Assumption | Not asked, low risk |
| A20 | Special characters are treated as plain text and must never break the page (PO, settled). Very long terms, negative or non-numeric prices and a missing `q` stay my assumption (A22: no maximum length is decided) | PO answer (Day 19) + Assumption | Half answered |
| A21 | Price ties: the PO did not decide. Sort assertions check non-decreasing or non-increasing prices only, never an exact order among ties | Assumption (PO: not decided) | My judgement |
| A22 | No maximum search length is decided, so a very long term asserts only "no crash, no broken page", never "must return results" | Assumption (PO: not decided) | My judgement |
| A23 | Mobile and accessibility are out of scope for this release | PO answer (Day 19): not decided for this release | Answered |

## 4. Risks

Ranked riskiest first. Rows marked "to verify" are not confirmed on the live site yet.

### Feature risks

| # | Risk | Likelihood | Impact | Why | A test idea |
|---|------|------------|--------|-----|-------------|
| 1 | A new search does not re-apply the selected sort, so results appear in a jumbled price order | High | Medium | Observed live: prices $14.15, $12.01, $14.24, $9.17 under "Price (Low - High)". Shoppers stop trusting the listing and miss the cheapest product | Select sort, run a new search, assert the order without re-selecting the sort |
| 2 | Search, filter and sort combined return wrong or unordered results | High | Medium | Same code path as risk 1 with filters added, so the observed bug makes this likely. The combined path is how shoppers use the page | Combine all three, then check match, range and order in one run |
| 3 | A price or category filter hides products that should show | Medium | High | Shoppers never see products they would have bought. Lost revenue, and nothing tells them | Compare filtered UI results against the API `between` and `by_category` results for the same input |
| 4 | The price filter returns out-of-range products, or mishandles the min and max bounds | Medium | High | A shopper filters $10 to $30, sees a $45 product, and the filter is meaningless | Assert every displayed price is within the bounds. Test products priced exactly at each bound |
| 5 | UI result count or pagination disagrees with the API total | Medium | High | Shoppers believe they have seen everything when products sit on unreachable pages | Compare the UI count for a search against the API total |
| 6 | Search misses a product that should match | Medium | High | A product that can't be found can't be bought. My probes were all `pliers` variants and all matched, so most of the catalogue is untested. If search is name-only, names with punctuation are the likely miss | Take product names from the API at test time, including names with punctuation, search each, and assert it appears |
| 7 | The slider default hides products over $100 (to verify) | Medium | High | The slider shows 1 to 100 but goes to 200. Shoppers would never see the dearer products | Open the untouched catalogue and compare the count and highest price with the API |
| 8 | Search or filter returns non-matching products | Low | High | Every probe passed, so breakage would need an untested path. A wrong product erodes trust in the whole catalogue | Search `pliers`, assert every result name contains the term (case-insensitive) |
| 9 | The displayed price differs from the API price | Low | High | UI and API agreed once, for `pliers`. A wrong price slips through because every other check passes | For each query, compare every displayed price against the API price at test time |
| 10 | State (search, filters, sort) is lost or wrongly kept on pagination | Medium | Medium | Shoppers page through, silently see the unfiltered list, and buy the wrong product or nothing | Apply all three, go to page 2, then re-check match, range and order |
| 11 | Multi-select brand or category logic is wrong | Medium | Medium | Results could ignore a selection or combine selections incorrectly | Select two brands, then two categories, and check each result belongs to one of them |
| 12 | A zero-results combination is a dead end | Medium | Medium | The shopper assumes the catalogue has nothing and leaves | Force an empty combination, check the message, and check that reset restores the full list |
| 13 | Slow response on the combined search, filter and sort query | Low | Medium | Not measured yet. The 2-second target is now PO-backed (about 2 seconds under normal conditions) | Assert API response and first render are under 2 seconds on the combined query |
| 14 | Clearing the search also clears filters and sort, or clears nothing | Medium | Low | The shopper has to redo their narrowing. Annoying, not damaging | Search, filter and sort, clear the search, then check only the term is cleared |
| 15 | Out-of-stock products appear as if buyable | Medium | Low | The shopper reaches a failed checkout. Frustration and support load | Find an out-of-stock product through the API and check how the UI shows it |
| 16 | Search box empties after a search, so the shopper can't edit the term | High | Low | Confirmed live on Day 18 (automation read the box after a search: empty, while the heading showed "Searched for: hammer"). Minor friction: the shopper retypes the term | Search, then assert the term is still in the box |
| 17 | Special characters break the page, or act as wildcards and match everything | Medium | High | The PO said special characters must never break the page. `%` as a SQL wildcard would match the whole catalogue, defeating search and filters | Search `%`, `'` and mixed-character terms; assert plain-text behaviour and an intact page (M9a) |

### Project and validity risks

| # | Risk | Likelihood | Impact | Why | How I handle it |
|---|------|------------|--------|-----|-----------------|
| P1 | The live site doesn't match release 2.4 | Medium | High | Every result and my recommendation rest on it | Asked the product owner (Q2). If it can't be confirmed, my recommendation is conditional |
| P2 | Catalogue changes during the week make my tests flaky | Medium | Medium | The brief says products change, so hard-coded counts or ids will break the tests | Rule for my code: take expected products from the API at test time, never fixed numbers or ids |

## 5. Scenarios

UI = Playwright against the live site. API = request against the live API. Both = the UI run uses the API response as its expected result. All product names, categories, brands, price bounds and counts are fetched from the API at test time.

Type: Positive = valid input, expected behaviour. Negative = invalid or no-match input. Boundary = at or next to a limit.

### Must test

| ID | Risk | Type | Scenario | Steps | Expected result | Source | UI/API | Automate |
|----|------|------|----------|-------|-----------------|--------|--------|----------|
| M1 | 1 | Positive | Selected sort applies to a new search | 1. Open catalogue. 2. Sort "Price (Low - High)". 3. Search a term chosen from the API that matches several prices. 4. Do not re-select the sort | Every result matches the term, and prices are non-decreasing (A21: no exact order among ties) | A3 (Q3, unanswered); Brief R5 | UI | Yes (core) |
| M2 | 2 | Positive | Sort by name and by price, both directions | 1. Open catalogue. 2. Apply name A to Z, name Z to A, price low to high, price high to low. 3. Read names and prices after each | Names in the selected alphabetical order, prices non-decreasing or non-increasing per direction (A21) | A16 (Q15); Brief R4, R5 | API | Yes (core) |
| M3 | 3 | Positive | Category filter shows the right products | 1. Get a category id from `/categories`. 2. Filter by it in the UI. 3. Get the API result for the same category | UI result set equals the API result set: nothing valid hidden, nothing extra | Brief R2, R6; A11 | Both | Not run (out of time, not completed in sprint) |
| M4 | 4 | Boundary | Products priced exactly at the min and max are included | 1. From the API, find the min and max price of real products in a category. 2. Filter by that range. 3. Compare with the API `between` result | Every displayed price is within the range. Products priced exactly at each bound are present | A5 (Q5); Brief R3 | UI | Yes (core) |
| M5 | 4 | Negative | Min greater than max (API) | 1. Call the API with an inverted `between` range (bounds from real products). 2. Observe the response. The UI's dual-handle slider cannot express an inverted range, so this is API-only | A defined result: an empty set, a validation error, or the values treated as swapped. No 500, no malformed body | A18 (Q17); A20 | API | Manual — PASS by hand |
| M6 | 5 | Positive | UI count and pagination agree with the API | 1. Search a term with more than one page of results. 2. Read the UI count and pagination. 3. Get the API total for the same term. 4. Walk to the last page | UI count equals the API total. The last page is reachable and holds the remaining products | A11 (Q11); Brief R6 | Both | Not run (out of time, not completed in sprint) |
| M7 | 6 | Positive | Search finds known products, including punctuation | 1. From the API, take product names, at least one with punctuation. 2. Search each in the UI | Each product appears in its results | Brief R1, R6 | API | Yes (core) |
| M8 | 6 | Positive | Partial and uppercase search | 1. Take a product name from the API. 2. Search a substring from the middle of it, a prefix of it, then the name in capitals | The product appears for all three variants | A13 (PO: matches anywhere in the name) | UI | Manual |
| M9a | 8 | Negative | Special characters are plain text and never break the page | 1. Search `%`, `'`, then a term with several special characters. 2. Observe | Each term is treated as plain text: no results or matching results, and the page never breaks, errors, or returns everything as a wildcard | PO answer (Day 19); A20 | UI | Yes (core) |
| M9b | 8 | Negative | Nonsense term | 1. Search a nonsense term. 2. Observe | A clear no-results message | Brief R8; A12 | UI | Manual — PASS by hand |
| M10 | 7 | Positive | Untouched catalogue shows everything | 1. Open the catalogue with no search, filter or sort. 2. Read the count and the highest displayed price. 3. Compare with the API | All products show, including any over $100. The count matches the API total | A4 (Q4); A11 | Both | Manual — FAIL by hand (D-04, no longer reproducible) |
| M11 | 9 | Positive | Displayed prices equal API prices | 1. For each query in M1 to M10, read every displayed price. 2. Match each to the API price for the same product | Displayed price equals the API price everywhere | Brief R6 | Both | Yes, as an assertion inside M1, M2, M4, M22 |
| M12 | 2 | Positive | Search, category and price combined | 1. Search a term. 2. Filter by a category. 3. Filter by a price range. 4. Compare with the API for the same combination | Results match the term, category and range at once | Brief R1, R2, R3, R6; A14 (PO: all filters apply together) | Both | Not run (out of time, not completed in sprint) |
| M13 | 8 | Positive | Every result matches the search | 1. Search a term from the API. 2. Read every result name on every page | Every name contains the term, case-insensitive. No other product appears | Brief R1, R6 | API | Yes (core) |
| M14 | 6 | Negative | Empty and spaces-only search show the full catalogue | 1. Submit an empty search. 2. Submit a search of spaces only. 3. Compare both with the untouched catalogue | Both show the full catalogue, with no error, and the count equals the API total | PO answer (Day 19); A11 | UI | Yes (core) |
| M15 | 4 | Boundary | Products just outside the bounds are excluded | 1. From the API, find a product priced at the max. 2. Filter with the max set one cent below that price. 3. Repeat for the min, one cent above | The product at the old bound is absent. Every displayed price is within the new range | A5 (Q5); Brief R3 | API | Yes (core) |
| M16 | 4 | Boundary | Min equals max | 1. Take a price held by at least one product from the API. 2. Filter with min and max both set to it | Only products priced exactly at that value appear | A5 (Q5); Brief R3 | API | Yes (core) |
| M17 | 6 | Boundary | Single-character search | 1. Search one letter taken from a product name | Every result name contains the letter, and no matching product is missing | A13; Brief R1 | Both | Manual — PASS by hand |
| M18 | 4 | Negative | Invalid price values through the API | 1. Call `GET /products` with `between` set to a negative number, then to non-numeric text | No server error. A validation error or an ignored range | A20 | API | Not run (by decision) |
| M19 | 5 | Negative | Page beyond the last | 1. Get the last page number from the API total. 2. Request the page after it | An empty result or a clear error. No server error | A19 | API | Not run (by decision) |
| M20 | 6 | Negative | Search API with no `q` | 1. Call `GET /products/search` without `q` | A validation error, since `q` is required. No server error | Docs (`q` is required); A20 | API | Manual — FAIL by hand (D-05, minor) |
| M21 | 6 | Boundary | Very long search term | 1. Search a term of 200 or more characters | No error and no broken page. A clear no-results message | A20 | UI | Not run (by decision) |
| M22 | 6 | Boundary | Leading and trailing spaces are trimmed | 1. Search `  <term>  ` (padded). 2. Compare with the results for `<term>` | Identical results, and the count equals the unpadded search count | PO answer (Day 19): spaces at the start or end are ignored | UI | Yes (core) |

### Should test

| ID | Risk | Type | Scenario | Steps | Expected result | Source | UI/API | Automate |
|----|------|------|----------|-------|-----------------|--------|--------|----------|
| S1 | 10 | Positive | State across pagination | 1. Apply search, filter and sort. 2. Move to page 2. 3. Re-check match, range and order | State persists. Results are still filtered, sorted and matching | A17 (Q16) | UI | If time allows |
| S2 | 11 | Positive | Multi-select | 1. Select two brands and read results. 2. Clear them, select two categories and read results | Results are the union within a group. Groups combine as AND | A14 (Q13) | Both | If time allows |
| S3 | 12 | Negative | Zero-results recovery | 1. Search a term. 2. Add a category and price range that match nothing. 3. Read the message. 4. Reset | A clear no-results message. Reset restores the full list | Brief R8, R9; A12 | UI | If time allows |
| S4 | 13 | Positive | Timing | 1. Run the combined query. 2. Measure API response time and time to first rendered result | Both under 2 seconds | A12 (Q12) | Both | If time allows |
| S5 | 14 | Positive | Clear search | 1. Search, filter and sort. 2. Clear the search (X). 3. Read filters and sort | Only the term clears. Filters and sort stay | A9 (Q9) | UI | If time allows |
| S6 | 15 | Positive | Out-of-stock presentation | 1. Find an out-of-stock product via the API. 2. Locate it in results. 3. Read its marking and buy button | It appears, marked "Out of stock", and is not buyable | A7 (Q7) | Both | If time allows |
| S7 | 12 | Positive | Result count and active filters are visible | 1. Apply a search and a filter. 2. Read the page | The result count is shown. Active filters are visible | A12 (Q12); Brief R8 | UI | If time allows |

### Manual check

| ID | Risk | Type | Scenario | Steps | Expected result | Source |
|----|------|------|----------|-------|-----------------|--------|
| C1 | 16 | Positive | Search box keeps the term | 1. Search. 2. Inspect the search box | The term is still in the box | A8 (Q8) | Manual — FAIL by hand (D-06) |

Coverage: every must-test risk (1 to 9) has a positive case; every invalid or no-match input has a negative case (M5, M9, M14, M18, M19, M20, S3, C1); every edge has a boundary case (M4, M6, M15, M16, M17, M21).

## 6. Test data and environment

### Where I test

- **Site:** the live Toolshop site (`TOOLSHOP_URL` in `.env`).
- **API:** the live Toolshop API (`TOOLSHOP_API_URL` in `.env`).
- **Browser:** desktop Chromium, viewport 1920x1080, through Playwright. No other browser or device (see Exclusions).
- **Release match:** the live site stands in for release 2.4 (A2, Q2). Every result in this plan is a result for the live site.
- **Access:** read-only. No POST, PUT or DELETE against the API. No login needed, and none is used.
- **Secrets:** no keys or passwords in the repo or in any AI tool.

### Data I need

| Data | Where it comes from | Used by |
|------|--------------------|---------|
| Product names, including one with punctuation | `GET /products` at test time | M7, M8, M13, M17 |
| A search term that matches several products with different prices | `GET /products` at test time | M1, M12 |
| A category id | `GET /categories` at test time | M3, M12 |
| Min and max prices of real products in a category | `GET /products` at test time | M4, M15, M16 |
| A price held by at least one product | `GET /products` at test time | M16 |
| API total and last page number for a search | `GET /products/search` at test time | M6, M19 |
| Two brands and two categories | `GET /brands`, `GET /categories` at test time | S2 |
| An out-of-stock product | `GET /products` at test time | S6 |

If a needed product doesn't exist at test time (for example, no product with punctuation, or none out of stock), the scenario is marked "not run, no data" in the results. It never passes by default.

### Rules for the data

- Create no data. Read everything from the API in the test run.
- Hard-code no product id, count, price or name (P2). The catalogue changes during the week.
- Category and brand ids rotate between sessions (observed Day 18: three different id sets in one afternoon). Read them from the page or the API in every run, never store them.
- Checking a parent category (Hand Tools) also checks its subcategories (observed Day 18). A filter by a parent is a filter by the union of its children; M3, S1 and S2 must read it that way.
- The search box is empty after a search while the heading shows the term (confirmed Day 18). The heading, not the input, is the reliable indicator of the active search.
- Compare names against the search term, never against a fixed product list. Injected products exist (for example "TDO Probe Product" in the Pliers category).
- The API is the oracle for products, counts, prices and categories. The oracle is trusted for data only. Behaviour comes from the brief and my assumptions.
- UI selectors, confirmed on Day 18: product names `[data-test^="product-name"]`; prices `[data-test="product-price"]`. Search input `#search-query`, submit `[data-test="search-submit"]`, clear `[data-test="search-reset"]`. Sort `[data-test="sort"]` (values `name,asc`, `name,desc`, `price,asc`, `price,desc`). Brand checkboxes `input[name="brand_id"]`, category checkboxes `input[name="category_id"]`, the id as `value`. Pagination `[data-test="pagination-prev"]`, `[data-test="pagination-next"]`, numbered page buttons.

### Evidence kept

Screenshots and the exact request and response for any failure, for the defect reports.

## 7. Release criteria

### Terms

- **Wrong products:** missing products, extra products, a wrong price, or a wrong count.
- **Wrong order:** the right products, in the wrong sort order.
- **Must-test failure:** any must-test scenario (M1 to M21) that fails.
- **Not run:** a scenario I could not run, with the reason recorded. It counts as untested, not as passed.

### Hold

I recommend hold if any one of these is true:

1. A must-test scenario for a High-impact risk (3, 4, 5, 6, 7, 8, 9) fails with wrong products. That is M3, M4, M6, M7, M8, M10, M11, M13, M15, M16 or M17.
2. Search, category and price combined (M12) returns wrong products on a common case.
3. The UI count or pagination disagrees with the API total (M6), or the last page can't be reached.
4. The price filter hides or shows the wrong products at the bounds (M4, M15, M16). The bounds are inclusive by the PO's answer, so there is no longer any condition on this.
5. An API request in M18, M19 or M20 returns a server error. This is a hold only if the same call is reachable from the UI. Otherwise it is a known risk.
6. Wrong order (M1, M2) happens in every search with a sort selected and re-selecting the sort does not fix it.
7. More than three must-test scenarios are not run.
8. A special-character search breaks the page or returns the entire catalogue as if the term were a wildcard (M9a fails, risk 17).

### Ship with known risks

I recommend this if none of the hold conditions is true and at least one of these is:

- A wrong-order failure exists with a workaround (for example M1, fixed by re-selecting the sort).
- A should-test scenario fails (S1 to S7) or a manual check fails (C1).
- A must-test scenario is not run, up to three of them.
- The release match (P1) cannot be confirmed.

The recommendation lists each failure with its defect report, every scenario not run with the reason, and the gaps: one browser, no mobile, no load testing, and accessibility covered only through the four visible criteria.

### Ship

I recommend ship only if all of these are true:

- All must-test scenarios pass.
- S1 and S3 were run and pass.
- No High-impact risk is confirmed.
- Any defects are Low impact, with reports filed.
- The product owner confirms the live site matches release 2.4 (P1).

### What can change the answer

After the Day 19 answers, the still-open questions are Q2 (release match), Q3 (sort on a new search), Q11 (count equals total) and the OR half of Q13 (multi-select within a group). A late answer to any of them can overturn a result: Q3 turns M1's outcome into a defect or a pass, Q11 turns M6's, the OR rule turns S2's. A5, A10, A13 and the AND half of A14 are settled by the PO and no longer open.

## 8. Results (Day 19)

Legend: PASS = ran and passed. FAIL (D-n) = failed, defect report n. XFAIL (D-n) = failed as expected against defect n, test automated and marked `test.fail()`. Not run = recorded with its reason.

| Scenario | Result | Evidence |
|----------|--------|----------|
| M1 | XFAIL (D-01) | `tests/m1-sort-applies-to-new-search.spec.ts`, 3 runs + Day 18 observation. API sorts correctly (M2), so the defect is the UI not re-applying the sort after a search |
| M2 (4 tests) | PASS | `tests/m2-sort-both-directions.spec.ts`, 12 of 12 across `--repeat-each=3` |
| M3 | PASS | `tests/m3-m6-m12-filter-count-combined.spec.ts`: category filter equals the API result set |
| M4, M15, M16 | PASS | `tests/m4-price-bounds.spec.ts`, 3 of 3. Bounds PO-backed (inclusive) |
| M5 | PASS (by hand) | `between=price,50,10` returns 200 with an empty set: a defined fallback, no crash (A18) |
| M6 | PASS | `tests/m3-m6-m12-filter-count-combined.spec.ts`: UI product count matches API total for a search |
| M7 | XFAIL (D-02) | `tests/m7-m13-search-accuracy.spec.ts`: full-name search for "Tape Measure 7.5m" returns 0 |
| M8a | PASS | `tests/m8-partial-uppercase.spec.ts`: prefix search finds the product |
| M8b | PASS | `tests/m8-partial-uppercase.spec.ts`: uppercase search finds the product |
| M8c | XFAIL (D-02) | `tests/m8-partial-uppercase.spec.ts`: mid-name substring matches nothing |
| M9a API (9 terms) | PASS | `tests/m9a-special-characters.spec.ts`: all terms under 500, no wildcard matches |
| M9a UI | PASS (by hand) | %%%, a%b, ' in the page: "There are no products found", page intact. Single-character terms do not fire a search (noted) |
| M9b | PASS (by hand) | Nonsense term shows the no-results message |
| M10 | FAIL (by hand, D-04, no longer reproducible) | The numbered walk collected 45 of 50 on Day 19: the UI showed buttons 1 to 5, the next arrow from page 5 did nothing. Later on Day 19 the catalogue changed (total 51, all six page buttons visible, page 6 reachable with an injected test product). DEFECT-04 is recorded with both states; it no longer reproduces on the live site |
| M11 | PASS | Asserted inside M2, M4, M22: displayed prices equal API prices |
| M12 | PASS | `tests/m3-m6-m12-filter-count-combined.spec.ts`: combined filters all apply |
| M13 | PASS | `tests/m7-m13-search-accuracy.spec.ts`: every result contains the term |
| M14 | XFAIL (D-03) | `tests/m14-empty-search.spec.ts`: spaces-only search shows "no products found" instead of the full catalogue |
| M17 | PASS (by hand) | Single letter "s": 41 of 41 result names contain "s" |
| M20 | FAIL (by hand) | No `q`: 200 with an empty set, not a validation error, though the docs say `q` is required. No server error, so the robustness half holds |
| M22 | PASS | `tests/m22-padded-term.spec.ts`: padded term returns the same results as unpadded |
| M18, M19, M21 | Not run | By decision (automation choice, Day 18): three, at the hold threshold |
| S1-S7, C1 | C1 FAIL (by hand) | The search box is empty after a search while the heading shows the term (A8, Q8, risk 16). S1-S7 not run |

**Not-run count: M3, M6, M12 (deferred to Day 20 morning) plus M18, M19, M21 (by decision) = six.** Hold condition 7 fires at more than three, so the release recommendation is **hold** unless M3, M6 and M12 run on Day 20 morning. That is the first task tomorrow. Even with all three passing, DEFECT-02 (search misses products whose names contain the term) triggers hold condition 1 on its own. DEFECT-04 (pagination) was observed on Day 19 but is no longer reproducible; it does not independently trigger a hold on the current state of the site.
