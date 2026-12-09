# Day 18 – Questions for the product owner

Questions are ordered by how much they block testing. Each has my assumption and its source. I check these against the answers tomorrow morning.

| # | Question | My assumption | Source |
|---|----------|---------------|--------|
| 1 | The brief covers category and price filters. The UI and API also offer brand, and the API has `is_rental`. Are brand and rental in scope for release 2.4? | Brand is in scope as a filter. Rental is out of scope. | Observed, Assumption |
| 2 | The live site stands in for the release. How can QA confirm it matches release 2.4? | It matches. If it can't be confirmed, my recommendation will be conditional. | Brief, Assumption |
| 3 | When a sort is already selected and the shopper runs a new search, I saw results in the wrong order until I re-selected the sort. Should the selected sort apply automatically to the new search? | Yes, results always follow the selected sort. | Observed, Assumption |
| 4 | The price slider shows 1–100 but goes up to 200. Should products over $100 be hidden by default? | No. All products show until the shopper moves the slider. | Observed, Assumption |
| 5 | Are products priced exactly at the minimum or maximum included in a price range? | Yes, both limits are included. | Assumption |
| 6 | Search matches product names only today. Is that intended, or should descriptions also match? | Names only. | Docs |
| 7 | Should out-of-stock products appear in search and filter results? | Yes, clearly marked "Out of stock". | Assumption |
| 8 | After a search, the search box was empty although the heading showed the term. Should the term stay in the box so the shopper can edit it? | Yes, it stays. | Observed, Assumption |
| 9 | What should clearing the search (X) do to the selected filters and sort? | It clears only the search term. | Assumption |
| 10 | What should an empty or spaces-only search do? | It shows the normal product list. | Assumption |
| 11 | How many results appear per page, and must the count shown in the UI always equal the API total? | Yes, they must always match. | Brief ("accurate"), Assumption |
| 12 | Are these acceptable? "Quick" means the API responds and results render in under 2 seconds on the current catalogue. "Easy to understand" means result count shown, active filters visible, one-click reset, and a clear empty-state message. | Yes to both. | Assumption |
| 13 | With two brands selected I saw products from either brand together (ForgeFlex and MightyCraft items in one list, 50 in total, matching the API's 40 + 10). With two categories selected (Pliers and Hammer) I saw all pliers and all hammers together, 9 on the first page. So selections within a group are combined as OR. Is that intended, and should different groups (brand, category, price) always combine as AND? | Yes: OR within a group, AND across groups. | Observed, Assumption |
| 14 | With no sort selected, the UI showed products in exactly the order the API returns with no `sort` parameter (Combination Pliers, Pliers, Bolt Cutters, and so on, item for item). Is the API's unsorted order the intended default order for the release? | Yes, the default order is the API's no-sort order. | Observed |
| 15 | The brief says shoppers can sort by name and by price. Should each sort offer both directions (A to Z and Z to A, low to high and high to low)? | Yes, both directions for both sorts. | Assumption |
| 16 | After a search, filter and sort, moving to page 2 kept all three: the results still matched the term, stayed in the selected category, and stayed in price order (checked on the live site: sort "price,asc" and eight category boxes still applied on page 2). Should all three stay applied across pages? | Yes, all three persist. | Assumption (observation supports it) |
| 17 | The price filter is a dual-handle slider with no text entry, so I could not make the minimum exceed the maximum through the page; the UI prevents it. Only the API's `between` parameter can express an inverted range (for example `price,200,10`). What should happen in that case: an empty result, an error, or the values treated as swapped? | A clear message or a defined fallback, with no crash or blank page. | Assumption |

## Settled by me, not asked

- Search is case-insensitive and matches partial words (observed with `pliers`, `PLIERS`, `plie`).
- Search, filters and sort otherwise work together (observed).
- No-match search shows "There are no products found." (observed).
- Multi-select within a group is OR; across groups is AND (observed, pending PO confirmation in Q13).
- Checking a parent category (Hand Tools) also checks its subcategories in the filter panel (observed: one click, eight boxes checked). Parent categories appear to act as select-all for their children.
- The search box is empty after a search while the heading shows the term (confirmed live; asked as Q8).
- The price filter is a dual-handle slider; the UI cannot express a minimum above a maximum (asked as Q17).
