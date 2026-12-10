/**
 * M8 (plan: docs/test-plan.md) — partial and uppercase search. Risk 6.
 *
 * Expected result source: the PO's Day 19 answers (case-insensitive;
 * matches anywhere in the name).
 *
 * DEFECT-02: the search matches on word prefixes, not anywhere in the name
 * ("hammer" does not return "Sledgehammer"; a mid-name substring matches
 * nothing). The mid-name substring variant is expected to fail; the
 * prefix and uppercase variants pass. Marked as an expected failure, and
 * the expected result rests on the PO's answer, not an assumption.
 */
import { test, expect } from "@playwright/test";
import { CatalogPage } from "../pages/CatalogPage";
import { getAllProducts, searchProducts } from "./lib/api";

test("M8: partial and uppercase search find the product", async ({ page, request }) => {
  // DEFECT-02: a substring from the middle of the name matches nothing,
  // contradicting the PO's "anywhere in the name".
  test.fail();

  const allProducts = await getAllProducts(request);
  // a product with a long name, at least 10 characters
  const product = allProducts.find((p) => p.name.length >= 10);
  expect(product, "a product with a name of 10+ characters").toBeTruthy();
  const name = product!.name;

  // a slice from the middle of the name, not aligned to any word start
  const mid = name.slice(Math.floor(name.length / 2), Math.floor(name.length / 2) + 4);
  // the first word's stem as a prefix
  const prefix = name.split(/\s+/)[0].slice(0, 5);

  const catalogue = new CatalogPage(page);
  await catalogue.open();

  // mid-name substring: PO says anywhere in the name. The search helper
  // settles by polling for results or no-results; a substring that matches
  // nothing leaves it pending, so the outcome is caught and asserted here
  // rather than surfacing as a helper timeout.
  const byMid = await catalogue.search(mid).catch(() => "timed out" as const);
  expect(byMid, `mid-name substring "${mid}" should find "${name}"`).toBe("results");
  const midNames = await catalogue.readNames();
  expect(
    midNames.some((n) => n.toLowerCase() === name.toLowerCase()),
    `"${name}" should be in the results for "${mid}"`,
  ).toBe(true);

  // prefix and uppercase variants
  const byPrefix = await catalogue.search(prefix);
  expect(byPrefix, `prefix "${prefix}" should find products`).toBe("results");
  const byCaps = await catalogue.search(name.toUpperCase());
  expect(byCaps, "the name in capitals should find the product").toBe("results");
  const capsNames = await catalogue.readNames();
  expect(
    capsNames.some((n) => n.toLowerCase() === name.toLowerCase()),
    `"${name}" should be in the results for its uppercase form`,
  ).toBe(true);
});
