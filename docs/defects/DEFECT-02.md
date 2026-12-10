# DEFECT-02: search misses a product whose name contains the term

- **Scenario:** M7 / M13 class (docs/test-plan.md), risk 6, search misses a product that should match
- **Severity:** High impact, Medium likelihood
- **Status:** Open. Found on Day 19 while building M1.
- **Expected result source:** the PO's Day 19 answer ("Does search match part of a name? Yes, anywhere in the name"). This one does NOT rest on an assumption: it contradicts a product-owner answer.

## Steps to reproduce

1. `GET /products` and confirm the product `Sledgehammer` exists (it also appears in the UI under the Hammer category filter).
2. `GET /products/search?q=hammer`.
3. Read the results.

## Expected

`Sledgehammer` is returned: its name contains "hammer", and the PO said search matches anywhere in the name.

## Actual

The search returns 6 products (total 6): Claw Hammer with Shock Reduction Grip, Hammer, Claw Hammer, Thor Hammer, Claw Hammer with Fiberglass Handle, Court Hammer. `Sledgehammer` is missing. The UI agrees with the API, so this is the search behaviour, not the UI.

## Evidence

- `GET /products/search?q=hammer` → 6 items, `total: 6` (Day 19, repeated).
- `GET /products` contains `Sledgehammer`.
- The UI, after searching `hammer` with a category filter, shows `Sledgehammer` under Hammer, so the product is live and reachable by category.

## Notes

- The reverse direction (every returned result matching) holds; the miss is the other side of accuracy: a matching product not returned.
- A product that cannot be found by a term in its own name cannot be bought through search. High impact per the risk table.
- Likely cause: the search matches on word boundaries or word prefixes rather than a plain substring. If so, other compounds (for example `Sledgehammer`-style names) are affected too; M7's name-walk will count them.
- **Day 19, M7 automated walk confirmed and extended the class:** searching the exact full name `Tape Measure 7.5m` returns **0 results**, while `Tape Measure` returns both tape measures and `7.5m` alone returns 0. So the defect is twofold: (a) substring misses (`hammer` → no `Sledgehammer`), and (b) exact full-name searches fail whenever the name contains a numeric token with punctuation. Any term containing `7.5m`-style tokens matches nothing. Evidence: the API probes above, repeated, plus the M7 spec (`tests/m7-m13-search-accuracy.spec.ts`), marked `test.fail()` with this reference.
- Affected scenarios: M7 (automated, expected failure), M13's complement, M17 (single-character search is manual; likely also affected since a single letter is a substring, not a word prefix).
