/**
 * M22 (plan: docs/test-plan.md) — leading and trailing spaces are trimmed.
 * Boundary, risk 6.
 *
 * Expected result source: the PO's Day 19 answer (spaces at the start or
 * end are ignored). The API trims padded terms (observed: q="  hammer  "
 * returns the same 6 products as q="hammer"); this test checks the UI
 * passes the padded term through the same way.
 */
import { test, expect } from "@playwright/test";
import { CatalogPage } from "../pages/CatalogPage";
import { getAllProducts, pickSearchTerm, searchProducts } from "./lib/api";

test("M22: a padded search term returns the same results as the unpadded term", async ({ page, request }) => {
  const allProducts = await getAllProducts(request);
  const term = await pickSearchTerm(allProducts);
  const expected = await searchProducts(request, term);
  expect(expected.length).toBeGreaterThan(0);

  const catalogue = new CatalogPage(page);
  await catalogue.open();

  const padded = await catalogue.search(`  ${term}  `);
  expect(padded, "the padded term should find the same products").toBe("results");
  const paddedNames = await catalogue.readNames();
  for (const name of paddedNames) {
    expect(name.toLowerCase()).toContain(term.toLowerCase());
  }

  // same first page as the unpadded search
  const plain = await catalogue.search(term);
  expect(plain).toBe("results");
  const plainNames = await catalogue.readNames();
  expect(paddedNames, "padded and unpadded results match").toEqual(plainNames);
});
