# Day 18 – Risk table

Ordered riskiest first. Likelihood leans on evidence from Day 18 exploration where it exists, otherwise on judgement. Rows marked "to verify" are not confirmed on the live site yet.

## Feature risks

| # | Risk | Likelihood | Impact | Why | A test idea |
|---|-----|------------|--------|-----|-------------|
| 1 | A new search does not re-apply the selected sort, so results appear in a jumbled price order | High | Medium | Observed live: prices $14.15, $12.01, $14.24, $9.17 under "Price (Low - High)". Shoppers stop trusting the listing and miss the cheapest product | Select sort, run a new search, assert the order without re-selecting the sort |
| 2 | Search, filter and sort combined return wrong or unordered results | High | Medium | Same code path as risk 1 with filters added, so the observed bug makes this likely. The combined path is how shoppers actually use the page | Combine all three, then check match, range and order in one run |
| 3 | A price or category filter hides products it should show | Medium | High | Shoppers never see products they would have bought. Lost revenue, and the shopper can't tell anything is missing | Compare filtered UI results against the API `between` and `by_category` results for the same input |
| 4 | The price filter returns out-of-range products, or mishandles the min and max bounds | Medium | High | A shopper filters $10–$30, sees a $45 product, and the filter is meaningless | Set a range, assert every displayed price is within the bounds, and test products priced exactly at each bound |
| 5 | UI result count or pagination disagrees with the API total | Medium | High | Shoppers believe they have seen everything when products sit on unreachable pages | Compare the UI count for a search against the API total |
| 6 | Search misses a product that should match | Medium | High | A product that can't be found can't be bought. My probes were all `pliers` variants and all matched, so most of the catalogue is untested. If search is name-only, names with punctuation are the likely miss | Take product names from the API at test time, including names with punctuation, search each, and assert it appears |
| 7 | The slider default hides products over $100 (to verify) | Medium | High | The slider shows 1–100 but goes to 200. Shoppers would never see the dearer products | Open the untouched catalogue and compare the count and highest price with the API |
| 8 | Search or filter returns non-matching products | Low | High | Every probe passed, so breakage would need an untested path. A wrong product erodes trust in the whole catalogue | Search `pliers`, assert every result name contains the term (case-insensitive) |
| 9 | The displayed price differs from the API price | Low | High | I saw UI and API agree once, for `pliers`. A wrong price is a trust and revenue bug that slips through because every other check passes | For each query, compare every displayed price against the API price at test time |
| 10 | State (search, filters, sort) is lost or wrongly kept on pagination | Medium | Medium | Shoppers page through, silently see the unfiltered list, and buy the wrong product or nothing | Apply all three, go to page 2, then re-check match, range and order |
| 11 | Multi-select brand or category logic is wrong | Medium | Medium | Results could ignore a selection or combine selections incorrectly | Select two brands, then two categories, and check each result belongs to one of them |
| 12 | A zero-results combination is a dead end | Medium | Medium | The shopper assumes the catalogue has nothing and leaves | Force an empty combination, check the message, and check that reset restores the full list |
| 13 | Slow response on the combined search, filter and sort query | Low | Medium | Not measured yet. The 2-second target is my proposal (Q12) | Assert API response and first render are under 2 seconds on the combined query, pending the product owner's answer |
| 14 | Clearing the search also clears filters and sort, or clears nothing | Medium | Low | The shopper has to redo their narrowing. Annoying, not damaging | Search, filter and sort, clear the search, then check only the term is cleared |
| 15 | Out-of-stock products appear as if buyable | Medium | Low | The shopper reaches a failed checkout. Frustration and support load | Find an out-of-stock product through the API and check how the UI shows it |
| 16 | Search box empties after a search, so the shopper can't edit the term | High | Low | Confirmed live on Day 18 (automation read the box after a search: empty, while the heading showed the term). Minor friction: the shopper retypes the term | Search, then assert the term is still in the box |

## Project and validity risks

| # | Risk | Likelihood | Impact | Why | How I handle it |
|---|-----|------------|--------|-----|-----------------|
| P1 | The live site doesn't match release 2.4 | Medium | High | Every result and my recommendation rest on it | Asked the product owner (Q2). If it can't be confirmed, my recommendation is conditional |
| P2 | Catalogue changes during the week make my tests flaky | Medium | Medium | The brief says products change, so hard-coded counts or ids will break the tests | Rule for my code: take expected products from the API at test time, never fixed numbers or ids |
