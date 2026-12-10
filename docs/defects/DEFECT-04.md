# DEFECT-04: the UI pagination offers 5 of 6 pages; 5 products are unreachable

- **Scenario:** M10 (docs/test-plan.md), risk 5 (UI count or pagination disagrees with the API total) — High impact
- **Severity:** High impact, confirmed
- **Status:** Confirmed on Day 19. The manual check from page 5 is done: the next arrow does not load a page 6.

## What was observed

- The API: `total: 50`, `last_page: 6`, `per_page: 9`.
- The UI pagination: buttons 1 to 5 and the prev/next arrows. No "6" button.
- A careful walk of the five numbered pages collected 45 unique products.
- From page 5, the next arrow was clicked twice: the grid did not change either time (page 5 first product unchanged). Force-clicking past the disabled state changes nothing either.

## The five unreachable products

The API's page 6: Random Orbit Sander ($100.79), Cordless Drill 20V ($125.23), Cordless Drill 24V ($66.54), Cordless Drill 18V ($119.24), Cordless Drill 12V ($46.50).

Three of the five are priced over $100. Risk 7 asked whether the slider default hides products over $100; it now appears the dearest products in the catalogue are unreachable through pagination, whatever the slider does.

## Expected

The pagination offers every page, and every product is reachable (A11: the count agrees with the API total).

## Evidence

- The automated M10 run: `expect(names.length).toBe(all.length)` failed 45 vs 50.
- The page walk with change detection, Day 19: pages 1 to 5 = 45 unique; the arrow page unchanged twice. Probe: `scripts/probe-page6.ts`.
- The API pagination metadata and page-6 contents, captured the same session.

## Impact for the recommendation

A shopper browsing the full catalogue can never see or buy the four cordless drills or the sander. Search can still find them by name (the drills appear in search results), but the browse path loses them. High impact: wrong products by omission, hold condition 1 (M10 fails with missing products).
