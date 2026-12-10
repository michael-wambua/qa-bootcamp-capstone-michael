/**
 * M14 (plan: docs/test-plan.md) — empty and spaces-only search show the
 * full catalogue. Risk 6.
 *
 * Expected result source: the PO's Day 19 answers (an empty search shows the
 * full catalogue; spaces at the start or end are ignored).
 *
 * DEFECT-03: a spaces-only search is sent untrimmed and returns "There are
 * no products found" instead of the full catalogue. Confirmed on Day 19:
 * the UI calls /products/search with q="   " and the API answers 200 with
 * zero products. The PO said spaces are ignored, so "   " should behave as
 * empty and show the full catalogue. Marked as an expected failure.
 */
import { test, expect } from "@playwright/test";
import { CatalogPage } from "../pages/CatalogPage";

test("M14: an empty or spaces-only search shows the full catalogue", async ({ page }) => {
  // DEFECT-03: spaces-only search shows "no products found" instead of the
  // full catalogue. The expected result rests on the PO's Day 19 answer,
  // not on an assumption.
  test.fail();

  const catalogue = new CatalogPage(page);
  await catalogue.open();

  // spaces-only
  const state = await catalogue.search("   ");
  expect(state, "spaces-only should behave as an empty search: full catalogue").toBe("results");
  expect(await catalogue.noResultsVisible(), "no no-results message for a spaces-only search").toBe(false);
  expect(await catalogue.gridCount(), "the full catalogue is shown").toBeGreaterThan(1);
});
