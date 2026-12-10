# DEFECT-03: a spaces-only search shows "no products found" instead of the full catalogue

- **Scenario:** M14 (docs/test-plan.md), risk 6
- **Severity:** Medium impact, confirmed live
- **Status:** Open. Found on Day 19 while building M14.
- **Expected result source:** the PO's Day 19 answers (an empty search shows the full catalogue; spaces at the start or end are ignored). This does not rest on an assumption.

## Steps to reproduce

1. Open the catalogue.
2. Type three spaces in the search box.
3. Click Search.

## Expected

The spaces are ignored, so the search behaves as empty: the full catalogue is shown.

## Actual

"There are no products found." The UI calls `GET /products/search` with `q="   "`, and the API answers 200 with zero products. The UI shows the empty state instead of trimming the term and showing the catalogue.

## Evidence

- Automated: `tests/m14-empty-search.spec.ts`, marked `test.fail()` with this reference; the run shows the empty state.
- API probe: `q="   "` → 200, `{"data":[],"total":0}`; `q="  hammer  "` → the same 6 results as `q=hammer` (so the API trims padded non-empty terms, but an all-spaces term is not treated as empty).
- Padded real terms work (M22 passes), which isolates the failure to the all-spaces case.

## Notes

- A shopper who types a space (easily done on mobile) sees "no products found" for a catalogue that has 50 products, and may leave.
- The fix could sit in either layer: trim before sending (UI) or treat a whitespace-only term as empty (API).
