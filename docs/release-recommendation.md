# Release recommendation: Toolshop release 2.4, product search, filter and sort

**Recommendation: Hold.**

The recommendation rests on the live site standing in for the release (assumption A2, Q2 unanswered). If the product owner cannot confirm the live site matches release 2.4, the hold applies regardless of these findings.

---

## Hold criteria met

The recommendation is Hold because three of the eight Hold conditions from `docs/test-plan.md` are met simultaneously.

**Hold condition 1:** a must-test scenario for a High-impact risk fails with wrong products.

- **M7 fails (DEFECT-02).** Search misses products whose names contain the term. Searching "hammer" does not return "Sledgehammer". Searching the full name "Tape Measure 7.5m" returns zero results. This contradicts the PO's Day 19 answer: "matches anywhere in the name." Evidence: `tests/m7-m13-search-accuracy.spec.ts` (marked `test.fail()`), reproduced on every run. A product that cannot be found cannot be bought.

**Hold condition 2:** search, category and price combined (M12) returns wrong products.

- **M12 was not run.** Per the plan's terms, a not-run scenario counts as untested, not as passed. The combined path is risk 2 (High likelihood, Medium impact) and uses the same sort code path as the confirmed DEFECT-01. I cannot say the combined path is correct.

**Hold condition 7:** more than three must-test scenarios are not run.

- Six scenarios were not run: M3, M6, M12 (out of time) and M18, M19, M21 (by decision). That is six, three above the threshold of three. This alone triggers a hold.

---

## What was tested and what passed

The price-filter accuracy, sort behaviour, and search-accuracy assertions were the core of the testing.

| Area | Scenarios | Result |
|------|-----------|--------|
| Sort all four directions, all pages | M2 | Pass |
| Price filter bounds (inclusive, one cent outside, min=max) | M4, M15, M16 | Pass |
| Special-character search (9 terms, API) | M9a | Pass |
| Every result matches the search term | M13 | Pass |
| Padded search term equals unpadded | M22 | Pass |
| Inverted price range | M5 | Pass (by hand) |
| Single-character search | M17 | Pass (by hand) |

---

## Confirmed defects

| ID | Title | Severity | Hold condition |
|----|-------|----------|----------------|
| DEFECT-02 | Search misses products whose names contain the term | High | 1 (wrong products) |
| DEFECT-01 | Sort not re-applied after a new search | Medium | 6 (but workaround exists) |
| DEFECT-03 | Spaces-only search shows "no products found" | Medium | — |
| DEFECT-04 | Pagination missing page 6 (observed Day 19, not reproducible later same day) | Was High, unresolved | — |
| DEFECT-05 | Missing `q` returns 200 instead of a validation error | Low | — |
| DEFECT-06 | Search box empties after a search | Low | — |

**Hold condition 6 (wrong order) is not independently met:** DEFECT-01 produces wrong order, but re-selecting the sort fixes it, so the workaround exists. This would be "ship with known risks" on its own. It becomes part of the hold because conditions 1 and 7 are also met.

---

## What was not tested

| Scenario | Risk | Impact | Why not run |
|----------|------|--------|-------------|
| M3: category filter equals the API set | 3 | Medium/High | Out of time |
| M6: UI count and pagination agree with the API | 5 | Medium/High | Out of time |
| M12: search + category + price combined | 2 | High/Medium | Out of time |
| S1-S7: should-test scenarios | 10–15 | Medium | Not reached |
| M18, M19, M21 | 4, 5, 6 | Medium | By decision |

M3, M6 and M12 are the three scenarios most likely to change this recommendation. They cover risks 2, 3 and 5. All are Medium or High impact. The hold on condition 7 would lift if they ran and passed, but condition 1 (DEFECT-02) would still require a fix before shipping.

---

## What would change the recommendation

**From Hold to Ship with known risks:**

1. DEFECT-02 is fixed and M7, M8 pass against the fix.
2. M3, M6 and M12 are run and pass.
3. The PO confirms the live site matches release 2.4 (Q2), or the recommendation is stated as conditional.

If those three conditions hold and the only remaining failures are DEFECT-01 (wrong order, workaround: re-select sort), DEFECT-03 (spaces-only), DEFECT-05 and DEFECT-06, the recommendation becomes Ship with known risks, with each failure documented and the team accepting the residual.

**From Ship with known risks to Ship:**

Additionally, DEFECT-01 is fixed and M1 passes; S1 and S3 run and pass; no new High-impact defect is found.

---

## Gaps that remain regardless

- One browser tested (desktop Chromium). No mobile, no cross-browser.
- No load or timing measurement beyond the hand-run M5 check.
- Accessibility covered only through the four visible criteria in A12. No screen-reader test.
- DEFECT-04 (pagination missing a page) appeared and disappeared on Day 19 within hours of each other, without a known fix. The underlying cause is unknown.
- Q2 (live site matches release 2.4) was never answered. Every result in this recommendation applies to the live site. Its correspondence with the actual release candidate is unconfirmed.

---

*Draft. To be completed in part 2.*
