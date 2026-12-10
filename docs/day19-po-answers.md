# Day 19 – PO answers, plan updates, and the build order

## Step 1: Which of my 17 questions were answered

| Q | Answered? | How |
|---|-----------|-----|
| Q5 bounds inclusive | **Yes** | Both ends included |
| Q10 empty search | **Yes** | Shows the full catalogue. "Spaces at the start or end are ignored" also settles spaces-only (same as empty) |
| Q12 "quick" | **Half** | About 2 s under normal conditions. "Easy to understand" is still mine, except the empty-state message, which the PO confirmed |
| Q13 OR/AND | **Half** | Search, category and price all apply together (AND across groups). OR within a group is still open |
| Q16 persistence | **Half** | "Sort applies to all results", so sort holds across pages. Search/filter persistence is still open |
| Q1, 2, 3, 4, 6, 7, 8, 9, 11, 14, 15, 17 | **No** | Stay as assumptions. Q6 is partly touched ("match anywhere in the name"), but names-only is still Docs |

Two settle-by-me items now have a PO source: case-insensitive and partial match (A13).

**One thing I didn't think to ask:** what happens when two products have the same price. The PO said it's not decided. It changes my sort assertions: I can only check "non-decreasing", not an exact order against the API. Close second: whether leading/trailing spaces are trimmed (answered yes, so it's a new test, M22).

## What changed in the plan

- Sources switched to PO answers: A5, A10, A13, the AND half of A14, the sort half of A17, the "quick" half of A12, plus the empty-state message.
- Kept as assumptions: A1–A4, A6–A9, A11, A15, A16, the OR half of A14, A18, A19, "easy to understand" in A12.
- New assumptions: A21 (price ties are unspecified; assert non-decreasing only), A22 (no maximum search length; test only "no crash"), A23 (mobile and accessibility out of scope, PO: not decided).
- A20 special characters now settled by the PO: plain text, must never break the page. M9 splits into **M9a** (special characters, now automated) and **M9b** (nonsense term, manual).
- M8 now uses a substring from the middle of a name, not only a prefix ("anywhere in the name").
- M14 is no longer "not run". It becomes a real case: empty and spaces-only both show the full catalogue, count equals the API total.
- New scenario **M22**: `"  term  "` returns the same results as `"term"`.
- M2 and M1 assertions: prices non-decreasing or non-increasing, no exact-order comparison with the API.
- New risk 17: special characters break the page or act as wildcards. High impact (the PO said "must never"), Medium likelihood (`%` as a SQL wildcard would match everything).
- Risk 13: the 2 s threshold is now PO-backed.
- Release criteria: the "unless Q5 says…" clause in Hold #4 is removed. Added to Hold: a special-character search that breaks the page. "What can change the answer" now lists only the still-open Q2, Q3, Q11 and the OR half of Q13.
- The not-run list is three (M18, M19, M21) because M14 is automated and M20 is run manually, as one API call. Not because of the threshold: if M20 had been left as stretch and skipped, it would be a fourth not-run and Hold 7 would fire.

## Step 3: Automation order (riskiest first)

1. **M1** (UI): selected sort survives a new search. First UI case (10:00).
2. **M2** (API): both sort directions, name and price, across all pages. First API case (11:15).
3. **M12** (Both): search + category + price combined. Promoted from stretch because the PO confirmed AND.
4. **M9a**: special characters never break the page. Risk 17 is High impact, so it goes here.
5. **M3**: category filter against the API.
6. **M4 + M15 + M16**: price bounds (inclusive, just outside, min = max). One parametrized API test, with M4 also in UI.
7. **M6**: UI count and pagination against the API total.
8. **M10 + M14**: untouched catalogue and empty search show the full catalogue.
9. **M7**: search finds names, including punctuation.
10. **M13 + M8 + M22**: every result matches, partial match from the middle, padded spaces.
11. **M11**: price equals the API price, as an assertion inside the cases above.

Manual, run and recorded: M5 (Q17 unanswered), M9b, M17, M20 (one API call without `q`), C1.
Recorded as not run (three): M18, M19, M21.
