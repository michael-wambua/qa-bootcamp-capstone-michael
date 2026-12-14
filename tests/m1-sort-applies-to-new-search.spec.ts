/**
 * M1 (plan: docs/test-plan.md) — a selected sort applies to a new search.
 *
 * Steps: sort "Price (Low - High)", then search a term picked from the API
 * at test time (several products, several distinct prices), and do NOT
 * re-select the sort.
 *
 * Expected result: every result name contains the term, and the displayed
 * prices are non-decreasing.
 * Source: A3 (Q3, unanswered by the PO). The expected result rests on an
 * assumption. Follow-up question sent to the PO after the sprint:
 * "Should the selected sort apply automatically to the new search results?"
 * If the PO answers no (observed behaviour is intended), test.fail() comes
 * off and DEFECT-01 is closed as by design. Brief R5. Ties not asserted (A21).
 */
import { test, expect } from "@playwright/test";
import { CatalogPage } from "../pages/CatalogPage";
import { getAllProducts, pickSearchTerm, searchProducts } from "./lib/api";

test("M1: selected sort applies to a new search", async ({ page, request }) => {
  // DEFECT-01: after a new search, the selected sort ("Price Low - High") is
  // not applied; results appear in the unsorted default order until the
  // shopper re-selects the sort. Reproduced three times on Day 19.
  // Expected: results follow the selected sort. NOTE: the expected result is
  // assumption A3 (Q3 unanswered); flagged as such in the defect report.
  test.fail();

  // ── arrange: dynamic data from the API ──────────────────────
  const allProducts = await getAllProducts(request);
  const term = await pickSearchTerm(allProducts);
  const expectedProducts = await searchProducts(request, term);
  expect(expectedProducts.length, `term "${term}" should match products`).toBeGreaterThan(0);

  const catalogue = new CatalogPage(page);
  await catalogue.open();

  // ── act: sort, then search, without re-selecting the sort ──
  await catalogue.sortBy("price,asc");
  await catalogue.search(term);

  // ── assert 1: every result matches the term (PO: anywhere in the name, case-insensitive) ──
  const names = await catalogue.readNames();
  expect(names.length).toBeGreaterThan(0);
  for (const name of names) {
    expect(name.toLowerCase()).toContain(term.toLowerCase());
  }

  // ── assert 2 (M11): displayed prices equal the API prices for the same products ──
  const apiPricesByName = new Map(expectedProducts.map((p) => [p.name, p.price]));
  const prices = await catalogue.readPrices();
  for (let i = 0; i < names.length; i++) {
    const apiPrice = apiPricesByName.get(names[i]);
    if (apiPrice !== undefined) {
      expect(prices[i], `displayed price for ${names[i]}`).toBeCloseTo(apiPrice, 2);
    }
  }

  // ── assert 3: prices non-decreasing (A21: property, not exact order) ──
  for (let i = 1; i < prices.length; i++) {
    expect(prices[i], `price ${i} should not be lower than price ${i - 1}`).toBeGreaterThanOrEqual(prices[i - 1]);
  }
});
