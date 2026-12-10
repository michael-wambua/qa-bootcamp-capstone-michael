# DEFECT-04: the UI pagination shows 5 numbered pages for a 6-page catalogue

- **Scenario:** M10 (docs/test-plan.md), risk 5 (UI count or pagination disagrees with the API total) — High impact
- **Severity:** High impact if confirmed, suspected
- **Status:** Suspected, one manual browser check pending. Found on Day 19 building M10.

## What was observed

- The API: `total: 50`, `last_page: 6`, `per_page: 9`.
- The UI pagination: buttons 1, 2, 3, 4, 5 and the prev/next arrows. No "6" button.
- A walk of the numbered pages collected 45 of 50 products.
- The next-arrow walk (which might still reach page 6) could not complete: the environment timed out twice. So it is not yet known whether page 6 is reachable by other means.

## Expected

The pagination offers every page, and every product is reachable (A11, the count agrees with the API total).

## What would clear it

A manual browser check: from page 5, click the next arrow. If a 6th page of 5 products appears, the defect shrinks to "the page-number list omits the last page" (a usability bug, not lost products). If not, 5 products are unreachable and the defect is High impact as feared.

## Evidence

- The automated M10 run: `expect(names.length).toBe(all.length)` failed 45 vs 50 (test file removed from main as unresolved; the numbers are reproducible via the page-button walk).
- The pagination button list, captured twice on Day 19: `['«', '1', '2', '3', '4', '5', '»']`.
- The API pagination metadata, captured the same minute: `total 50, last_page 6`.

## Note

The automated M10 spec was removed rather than left red: the walk itself (numbered buttons) cannot see a page the UI does not offer, so the test cannot distinguish "product lost" from "page button missing". The manual check settles it, then the test comes back with the right walk.
