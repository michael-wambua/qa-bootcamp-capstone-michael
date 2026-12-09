# Day 18 – Scope and exclusions

The live site stands in for release 2.4. Scope follows the risk table: higher-ranked risks are tested first and in more depth. Source key: Brief, Docs (API documentation), Observed (my exploration), Assumption (my judgement, checked against the product owner's answers tomorrow).

## In scope

### Must test (risks 1–9)

Tested through both the UI and the API, and automated where it is stable.

| Risk | What I test |
|------|-------------|
| 1 | A new search re-applies the selected sort |
| 2 | Search, filter and sort combined: match, range and order |
| 3 | Price and category filters don't hide products that should show |
| 4 | Price filter returns only in-range products, including both bounds |
| 5 | UI count and pagination agree with the API total |
| 6 | Search finds products, using names taken from the API at test time (including names with punctuation) |
| 7 | The slider default doesn't hide products over $100 |
| 8 | Search and filter return only matching products |
| 9 | Displayed prices equal API prices for the same query |

### Should test (risks 10–15)

Tested, with fewer cases. Automated only if time allows.

| Risk | What I test |
|------|-------------|
| 10 | State survives moving to page 2 |
| 11 | Multi-select brand and category behaviour |
| 12 | Zero-results message and the way back to the full list |
| 13 | One timing check: API response and first render under 2 seconds on the combined query |
| 14 | Clearing the search clears only the term |
| 15 | Out-of-stock products are marked |

### Checked once, not automated

- Risk 16: the search box keeps the term after a search. Manual check and a note in the plan. It's a minor inconvenience.

### Handled by process

- P1, the live site matching release 2.4: asked the product owner (Q2). If it can't be confirmed, my recommendation is conditional.
- P2, a changing catalogue: all expected values come from the API at test time. Nothing hard-coded.

## Exclusions, with reasons

| Left out | Reason |
|---------|--------|
| Rental filter (`is_rental`) | The brief covers category and price only. I assume rental is out of scope (Q1) |
| Brand filter in depth | The brief doesn't list it. I test it only as part of multi-select (risk 11) |
| Cart, checkout, payment, invoices | The brief covers finding products, not buying them |
| Product detail pages, related products, specs | Outside search, filter and sort. I only read the displayed price (risk 9) |
| Login, registration, favorites, contact, reports | Unrelated to the feature |
| Category tree endpoint (`/categories/tree`) | Only used to find valid category slugs for test data |
| Load and stress testing | The brief asks for "quick", not capacity. One timing check covers it (risk 13) |
| Cross-browser and mobile layouts | No requirement names them, and the time is three days. Tests run in one browser |
| Accessibility | Not in the brief. "Easy to understand" is covered through the four criteria in R8 |
| Security testing beyond special characters | Out of the brief. I include one `%` and `'` search as a check |
| Changing product data through the API (POST, PUT, DELETE) | The brief says I can't change the product, and it would alter the live catalogue |

## Assumptions

The assumption register lives in `test-plan.md`, section 3, as A1–A18 (final Day 18
numbering, including the late additions: A16 sort directions, A17 pagination
persistence, A18 min-above-max). The earlier draft numbering here is superseded;
`test-plan.md` is the single source. Each assumption carries the PO question it
checks against, and under the plan's source rule nothing is sourced from
observation alone.
