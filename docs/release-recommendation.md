# Release recommendation: Toolshop release 2.4, product search, filter and sort

**Recommendation: Hold.**

This recommendation applies to the live site at https://practicesoftwaretesting.com, which stands in for the release (assumption A2, Q2 unanswered by the PO). If the PO cannot confirm the live site matches release 2.4, the hold applies regardless of these findings and the recommendation is conditional on that confirmation.

---

## Hold criteria met

Three of the eight Hold conditions in `docs/test-plan.md` section 7 are met.

### Condition 1: a must-test scenario for a High-impact risk fails with wrong products

**M7 fails: search misses products whose names contain the term (DEFECT-02).**

Searching "hammer" does not return "Sledgehammer". Searching the full name "Tape Measure 7.5m" returns zero results. The PO's Day 19 answer was explicit: "Does search match part of a name? Yes, anywhere in the name." This failure contradicts a product-owner answer, not an assumption.

Evidence:
- `tests/m7-m13-search-accuracy.spec.ts` — marked `test.fail()`, reproduced on every run: https://github.com/michael-wambua/qa-bootcamp-capstone-michael/blob/main/tests/m7-m13-search-accuracy.spec.ts
- `tests/m8-partial-uppercase.spec.ts` — mid-name substring "on P" does not find "Combination Pliers": https://github.com/michael-wambua/qa-bootcamp-capstone-michael/blob/main/tests/m8-partial-uppercase.spec.ts
- `docs/defects.md` — DEFECT-02 section: https://github.com/michael-wambua/qa-bootcamp-capstone-michael/blob/main/docs/defects.md
- CI run (all 23 tests, expected failures confirmed): https://github.com/michael-wambua/qa-bootcamp-capstone-michael/actions

A product that cannot be found by a term in its own name cannot be bought through search. This is a High-impact risk (risk 6 in the plan).

### Condition 7: more than three must-test scenarios are not run

Six scenarios were not run: M3, M6 and M12 (out of time, not completed in sprint) and M18, M19 and M21 (by decision). That is six, three above the threshold of three.

Evidence: `docs/test-plan.md` section 8, results table: https://github.com/michael-wambua/qa-bootcamp-capstone-michael/blob/main/docs/test-plan.md

The not-run count means I cannot give a full picture of whether the feature is correct. M3 (category filter), M6 (UI count vs API total) and M12 (combined path) each cover a Medium/High risk. Even if all six ran and passed, Condition 1 (DEFECT-02) would still require a fix before shipping.

---

## What passed

The price-filter accuracy, sort order, and search-precision assertions all held.

| Area | Scenarios | Evidence |
|------|-----------|----------|
| Sort all four directions, all pages (API) | M2, 12 of 12 runs | `tests/m2-sort-both-directions.spec.ts` |
| Price filter bounds (inclusive, one cent outside, min=max) | M4, M15, M16 | `tests/m4-price-bounds.spec.ts` |
| Special-character search: not wildcards, no crash (9 terms) | M9a | `tests/m9a-special-characters.spec.ts` |
| Every search result contains the search term | M13 | `tests/m7-m13-search-accuracy.spec.ts` |
| Padded search term equals unpadded | M22 | `tests/m22-padded-term.spec.ts` |
| Inverted price range: safe fallback, no crash | M5 (by hand) | `docs/test-plan.md` section 8 |
| Single-character search: all results match | M17 (by hand) | `docs/test-plan.md` section 8 |

All automated test files linked above: https://github.com/michael-wambua/qa-bootcamp-capstone-michael/tree/main/tests

---

## All confirmed defects

| ID | Title | Severity | Triggers hold | Evidence |
|----|-------|----------|---------------|----------|
| DEFECT-02 | Search misses products whose names contain the term | High | Yes, condition 1 | `docs/defects.md`, `tests/m7-m13-search-accuracy.spec.ts` |
| DEFECT-01 | Sort not re-applied after a new search | Medium | No, workaround exists | `docs/defects.md`, `tests/m1-sort-applies-to-new-search.spec.ts` |
| DEFECT-03 | Spaces-only search shows "no products found" | Medium | No | `docs/defects.md`, `tests/m14-empty-search.spec.ts` |
| DEFECT-04 | Pagination showed 5 of 6 pages on Day 19; five products unreachable | Was High, not reproducible | Was yes, now unclear | `docs/defects.md`, `docs/evidence/d04-pagination-current.png` |
| DEFECT-05 | Missing `q` returns 200, not a validation error | Low | No | `docs/defects.md` |
| DEFECT-06 | Search box empties after a search | Low | No | `docs/defects.md`, `docs/evidence/c1-empty-search-box.png` |

**On DEFECT-01:** wrong order, but re-selecting the sort fixes it. Under the plan's criteria this would be "ship with known risks" on its own. It sits inside the hold because conditions 1 and 7 are also met.

**On DEFECT-04:** the pagination defect appeared and disappeared on Day 19 within hours. The cause is unknown. The current site shows six page buttons and all pages reachable, but the brief's warning that the catalogue changes during the week means this cannot be treated as fixed.

---

## What was not tested

| Scenario | Risk | Why not run | Business risk if shipped |
|----------|------|-------------|--------------------------|
| M3: category filter equals the API result set | 3 (Medium/High) | Out of time | A filter could hide products silently: lost sales with no visible error |
| M6: UI count and pagination agree with the API | 5 (Medium/High) | Out of time | Shoppers believe they have seen everything when products are on unreachable pages |
| M12: search, category and price combined | 2 (High/Medium) | Out of time | The main shopper path untested; shares code with the confirmed sort defect |
| S1–S7, C1 | 10–16 | Not reached | State lost on pagination, multi-select behaviour, zero-results recovery: all unknown |
| M18, M19, M21 | 4, 5, 6 | By decision | Edge cases; API robustness partially covered by M9a and M5 |

One browser tested (desktop Chromium). No mobile. No load test. Accessibility covered through four visible criteria only.

---

## What would change the recommendation

**From Hold to Ship with known risks — three things required:**

1. **Fix DEFECT-02** and run M7 and M8 against the fix until they pass.
2. **Run M3, M6 and M12.** All three must pass. This clears condition 7 and covers the three highest-risk untested paths.
3. **Confirm Q2.** The PO confirms the live site matches release 2.4, or the recommendation is stated as conditional on that match.

If all three are met and the only remaining failures are DEFECT-01 (workaround: re-select sort), DEFECT-03 (spaces-only edge case), DEFECT-05 and DEFECT-06, the recommendation becomes Ship with known risks, with each failure named, a workaround or acceptance documented for each, and the gaps (one browser, no mobile, no load) stated clearly.

**From Ship with known risks to Ship — additionally required:**

- Fix DEFECT-01 and M1 passes.
- Run S1 (state across pagination) and S3 (zero-results recovery); both pass.
- No new High-impact defect found.
