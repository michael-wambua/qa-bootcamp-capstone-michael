# Day 18 – Brief in my own words

## Requirements (one line each)

R1  A shopper can type a product name from anywhere on the site and get matching products, or a clear zero-results state when nothing matches.
R2  A shopper can narrow results by category.
R3  A shopper can narrow results by price range.
R4  A shopper can sort results by name.
R5  A shopper can sort results by price.
R6  Results are accurate: a search for a known product returns it, and a filter never returns products outside its range.
R7  Results are quick: the API responds and the first results render in under 2 seconds on the current catalogue size.
R8  Results are easy to understand: result count shown, active filters visible, one-click reset, and a clear empty-state message.
R9  A shopper can clear the search and filters and return to the unfiltered catalogue.
R10 Search, filter and sort state persists when the shopper moves to another page of results.

## Need to know, split by who answers

### Product owner must answer

- Is search matching partial or exact, and case-insensitive? Name only, or description and category too?
- One category or several at once? Do subcategories count under their parent?
- Is "quick" met by under 2 seconds (API response and first render, current catalogue size) — yes or no?
- Is "easy to understand" met by those four things on the page — yes or no?
- What is the default order when no sort is chosen?
- Should out-of-stock products appear in results?
- Must the UI result count and pagination agree with the API totals?

### API documentation should answer

- Are the price min and max bounds inclusive?
- How does the API express sort direction and sort field?
- What are the pagination parameters (page size, page number)?

### I find out by exploring the site

- Is search in practice case-insensitive, and does it match partial names?
- Is min > max rejected, ignored, or silently swapped?
- What does the empty state actually say after zero results?
- Do search and filters persist across a page change in the current UI?
- Is search reachable from every page or only the catalogue page?
- How many results per page, and is sorting stable across a page change?

## Cross-cutting

Search, filter and sort must work together, and the UI must handle a combination that returns nothing.
The live site stands in for the release, so the recommendation rests on the live site matching release 2.4.
