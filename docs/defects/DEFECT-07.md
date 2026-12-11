# DEFECT-07: sorting by price produces duplicate product ids across pages

- **Scenario:** M2 (docs/test-plan.md), risk 5 (UI count or pagination disagrees with the API total)
- **Severity:** High — a shopper browsing by price will see the same products twice and miss others
- **Status:** Open. Found in CI on Day 20 when the shared catalogue grew to 64 products through injected test data.
- **Expected result source:** A11 (Q11 unanswered), brief R6 ("accurate"). Every product should appear exactly once; the unique-id count should equal the API total.

## Steps to reproduce

1. `GET /products?sort=price,asc` and walk all pages.
2. Collect all product ids.
3. Compare `new Set(ids).size` with the API's `total`.

## Expected

`unique ids == total`: every product appears exactly once across all pages.

## Actual

API total: 64. Unique ids collected: 60. Four ids appear on two pages each:
- `01m9jdvbkjahysx4wtfd92mg05`
- `01m9jdvcvwv6tym7yhxg377za6`
- `01m9jdv9d42srjsq9e9340223r`
- `01m9jdvaptd0txemtjkc7wyzzt`

Reproduced three times in CI (all retries fail on the same assertion). The same assertion (`sort=name,asc`, `name,desc`, `price,desc`) passed, so the duplicate is specific to `price,asc` pagination in the current catalogue state.

## Evidence

- `tests/m2-sort-both-directions.spec.ts` — M2 price,asc fails `ids unique across pages`, Expected: 64, Received: 60. Marked `test.fail()` with this reference.
- API probe from Day 20: `collected: 64, unique: 60, duplicate ids (4): [...]`
- CI run on Day 20: 1 failed (3 retries), 22 passed.

## Notes

- The catalogue is shared and has grown: 50 products (Day 18) → 51 (Day 19 evening) → 64 (Day 20 CI). The injected test products include IDs with lowercase prefixes (`01m9jd...`) distinct from the original uppercase IDs (`01M9JC...`), suggesting they were added by other bootcamp participants.
- The root cause is likely that the pagination is based on insertion order and the price sort breaks the page boundary assumptions when products share a price or when new products are inserted mid-price-range.
- This defect is on the shared practice environment, not necessarily on release 2.4.
