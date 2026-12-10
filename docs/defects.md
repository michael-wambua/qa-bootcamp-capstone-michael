# Defect index

Full reports live in `docs/defects/`. Statuses as of Day 19 evening.

| ID | Title | Severity | Status | Report |
|----|-------|----------|--------|--------|
| DEFECT-01 | A new search does not re-apply the selected sort | High likelihood, Medium impact | Open, reproduced 4x, localised to the UI (the API sorts correctly, M2) | `defects/DEFECT-01.md` |
| DEFECT-02 | Search misses matching products: substrings and full names with numeric tokens | Medium likelihood, High impact | Open, reproduced. "hammer" does not return "Sledgehammer"; the exact name "Tape Measure 7.5m" returns 0 | `defects/DEFECT-02.md` |
| DEFECT-03 | A spaces-only search shows "no products found" instead of the full catalogue | Confirmed live | Open. The UI sends the untrimmed term; the API answers 200 with zero products. Against the PO's Day 19 answer (spaces ignored) | `defects/DEFECT-03.md` |
| DEFECT-04 | The UI pagination shows 5 numbered pages for a 6-page catalogue; 5 of 50 products were not reachable in the walk | Suspected, one manual check pending | The numbered-page walk collected 45 of 50 products; the API reports 6 pages. The next-arrow path timed out on a flaky environment; a manual browser check will confirm or clear it | `defects/DEFECT-04.md` |
| DEFECT-05 (minor) | Search without `q` returns 200 with an empty set, not a validation error | Low | The docs say `q` is required. No server error, so the robustness expectation holds; the documented contract does not | (this file) |

## DEFECT-05 detail

`GET /products/search` with no `q`: HTTP 200, `{"data":[],"total":0}`. Expected: a 4xx validation error per the API documentation (M20). Robustness holds (no 500, parseable body); the documented contract does not.
