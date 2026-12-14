# DEFECT-01: a new search does not apply the selected sort

- **Scenario:** M1 (docs/test-plan.md), risk 1
- **Severity:** Medium impact, High likelihood (risk table row 1)
- **Status:** Open. Reproduced four times on Day 19 (three automated runs, one scripted observation), once on Day 18 by hand.
- **Expected result source:** assumption A3 (Q3, unanswered by the PO) and the brief's sort requirement (R5). The expected result rests on an assumption, flagged as such: if the PO later says the observed behaviour is intended, this stops being a defect and the test mark comes off.

## Steps to reproduce

1. Open the catalogue (https://practicesoftwaretesting.com).
2. Sort by "Price (Low - High)".
3. Search `hammer` (any term matching several prices).
4. Do not re-select the sort.

## Expected

Every result matches the term, and prices are non-decreasing (ties not asserted, A21).

## Actual

The results match the term, but in the unsorted default order. Observed on Day 19 (term `hammer`, sort `price,asc`): $13.41, $12.58, $11.48, $11.14, $20.14, $18.63. On Day 18 (term `pliers`): $14.15, $12.01, $14.24, $9.17.

## Workaround

Re-selecting the sort after the search restores the correct order: $11.14, $11.48, $12.58, $13.41, $17.75, $18.63, $20.14. This is the basis for "ship with known risks" if nothing worse appears.

## Evidence

- Automated: `tests/m1-sort-applies-to-new-search.spec.ts`, marked `test.fail()` with this reference. Three runs on Day 19, all failing at the order assertion.
- Trace and error context under `test-results/` from each run.
- Day 18 observation and Day 19 scripted confirmation (prices listed above).

## Follow-up needed: Q3

A3 (the expected result for this defect) is still an assumption because Q3 was not answered by the PO during the sprint. The follow-up question is:

> **Q3 follow-up:** When a sort is already selected and the shopper runs a new search, should the selected sort apply automatically to the new search results, without the shopper needing to re-select it?

If the PO answers **yes**: the behaviour is a defect, this report stands, and M1's `test.fail()` mark and DEFECT-01 remain.
If the PO answers **no** (the observed behaviour is intended): M1's expected result changes, `test.fail()` comes off, and this report is closed as "by design".

Until this is answered, the expected result in M1 and this report rests on assumption A3.

## Notes

- The failure is not the search itself: names match, and the count agrees with the API. Only the order is wrong.
- **The API is not the cause.** The API sorts correctly across all pages, but in M1 the UI shows prices out of order after a new search with a sort selected. So DEFECT-01 sits in the UI, not the API. Evidence: M2 (`tests/m2-sort-both-directions.spec.ts`) checks `GET /products` sorted by `name,asc`, `name,desc`, `price,asc` and `price,desc` across every page: 12 of 12 runs pass, with unique ids and counts equal to the API total.
- Possibly the same root cause as risk 2 (the combined path), since search + filter + sort shares this code. M12's result will confirm or separate them.
