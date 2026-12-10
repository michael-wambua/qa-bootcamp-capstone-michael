# Day 18 – What to automate on Thursday

I chose cases that are repeatable, stable and worth protecting, and that I can finish well in one day, not what looks impressive. Every expected value comes from the API at test time, never from fixed data (P2). Scenario IDs are from `docs/test-plan.md`.

## The cut line (Day 19 final)

**Core, must finish:** the eleven steps in `docs/day19-po-answers.md`, riskiest first (M1, M2, M12, M9a, M3, M4, M15, M16, M6, M10, M14, M7, M13, M8, M22, and M11 as an assertion inside them).
**Manual, run and recorded:** M5, M9b, M17, M20 (one API call without `q`), C1. There is no stretch: everything else is either in the core, manual, or recorded as not run.
Everything below the line is run manually on Thursday or Friday and recorded, if the day runs short.

M12 was promoted on Day 19: the PO confirmed the AND rule. M9a, M14 and M22 are new or promoted from the Day 19 answers. M20 is a manual run, not stretch: as a must-test scenario, skipping it would make a fourth not-run and fire Hold 7. The not-run set is exactly three (M18, M19, M21).

## What I will automate

> **Superseded on Day 19.** The table below was the Day 18 selection. The final Day 19 order, with M12, M9a, M14, M22 and M8 promoted or added after the PO's answers, lives in `docs/day19-po-answers.md`. Kept here for the record of what changed.

### Day 18 selection (record)

| # | Scenario | Layer | Risk | Why I chose it |
|---|----------|-------|------|----------------|
| 1 | M1: selected sort applies to a new search | UI | 1 | My riskiest case, and I already saw it fail. A test makes the defect repeatable and gives me evidence for the defect report. The API gives the expected set of products; the order is asserted by property (each price is at least the one before it), because `GET /products/search` has no sort parameter and cannot provide an expected order |
| 2 | M4: price range bounds in the UI, one slider case | UI, with the API as oracle | 4 | One slider interaction only. Slider dragging is fragile, so exactly one case does it, and the bounds come from the API |
| 3 | M15, M16: one cent outside the bound, and min equals max | API, via `between` | 4 | The slider may not have cent granularity, so M15 is likely impossible in the UI. At the API layer both cases are exact requests with exact responses, stable by construction |
| 4 | M7, M13: search finds products from the API list, and every result matches the term | API | 6, 8 | Running over many product names covers far more of the catalogue than my `pliers` probes did. The API layer avoids walking every page in the browser, which is slow and flaky. The UI side of search is covered by items 1 and 5 |
| 5 | M6: UI count and pagination agree with the API total | UI and API | 5 | Shoppers can't see missing products on other pages. The check is a number comparison, which is stable |
| 6 | M10: untouched catalogue shows everything, including products over $100 | UI and API | 7 | It tests the slider default risk directly. It needs no special data and runs in seconds |
| 7 | M2: sort by name and price, both directions | API | 2 | Four calls cover R4 and R5. I check order from the response, which is stable |
| 8 | M3: category filter equals the API result set | UI, with the API as oracle | 3 | Risk 3 is High-impact (a filter hiding products loses sales) and had no core case. Category ids are read from the API at test time, so the case is as stable as it can be |

**--- stretch below this line ---**

| 9 | M20: search API with no `q` returns a validation error, not a server error | API | 6 | My negative case. A few lines, and it checks the documented requirement. Stretch because it is small and can run manually if Thursday is tight |

Every automated scenario also asserts M11 (displayed price equals API price) where a price is read.

## UI and API cover

- UI (core): M1, M3, M4, M6, M10. API (core): M2, M7, M13, M15, M16.
- Stretch: M12 (UI), M20 (API).

## The most important cases I left out, in order

1. **S1, state across pagination (risk 10, Medium/Medium).** The most important case not automated: it needs a stable multi-page UI flow (search, filter, sort, paginate, re-verify all three), which is the slowest and flakiest thing to build in one day. It is the first candidate to automate after Thursday, and it runs manually before the recommendation.
2. **M5, min above max.** Its pass condition is undefined until the PO answers Q17; automating a guess produces noise. It joins the build on Day 19 if the answer arrives, otherwise it is a manual probe.
3. **M14 and M9, empty, spaces-only and special-character search.** Quick manual checks, low build value; automated only if a manual run fails.
4. **M21, very long search term.** The weakest must-test case; one manual probe.

Also left out, lower down: M8 and M17 (A13 is low risk, one manual check each), M18 and M19 (recorded as not run unless time appears), S3 (waits on Q9/Q12), S4 (timing is flaky in a shared environment; one manual measurement), S2, S5, S6, S7, C1 (should-test and manual, run by hand if time allows). M12 is stretch-automated, or run manually (see the reconciliation).

## Reconciliation with the release criteria (Day 19 update)

Manual runs count as runs. After the Day 19 promotions (M14 and M22 automated, M9a automated, M9b split out), the manual set is three: M5 (Q17 unanswered), M9b, M17. The recorded not-run set is exactly three: M18, M19, M21. Three not-run sits one inside the hold threshold of "more than three". If any manual run slips to not-run, the hold condition fires.

## Day 19 decisions

- M12 is promoted to core: the PO confirmed the AND rule on Day 19.
- M20 is a manual run, not stretch, so the not-run count stays at three.
- M5 stays manual: Q17 was not answered.
- **Day 19 evening update:** built and in main: M1, M2, M4, M15, M16, M9a (API), M7, M13, M8, M14, M22. M3, M6 and M12 deferred to Day 20 morning: the 15:30 stop arrived with the environment flaky and M10's pagination finding needing a manual check. Not-run count is six (M3, M6, M12, M18, M19, M21), so hold condition 7 fires unless the three deferred scenarios run on Day 20 morning, before anything else.

## AI log

The prompts, reasons and corrections for today are in [docs/ai-log.md](https://github.com/michael-wambua/qa-bootcamp-capstone-michael/blob/main/docs/ai-log.md), including the shortlist cut, the slider fragility point, the M3-into-core swap, and every change I made after the two review passes.
