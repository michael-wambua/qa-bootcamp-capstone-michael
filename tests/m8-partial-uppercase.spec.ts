/**
 * M8 (plan: docs/test-plan.md) — partial and uppercase search. Risk 6.
 * Split into three tests, one behaviour each.
 *
 * Expected result source: the PO's Day 19 answers
 * (case-insensitive; matches anywhere in the name).
 */
import { test, expect } from "@playwright/test";
import { CatalogPage } from "../pages/CatalogPage";
import { getAllProducts } from "./lib/api";

test("M8a: a prefix finds the product", async ({ page, request }) => {
  const allProducts = await getAllProducts(request);
  const product = allProducts.find((p) => p.name.split(/\s+/)[0].length >= 4);
  expect(product, "a product with a first word of 4+ chars").toBeTruthy();
  const prefix = product!.name.split(/\s+/)[0].slice(0, 5);

  const catalogue = new CatalogPage(page);
  await catalogue.open();
  await catalogue.search(prefix);
  await expect(
    page.locator('[data-test^="product-name"]').filter({ hasText: product!.name }),
    `prefix "${prefix}" should find "${product!.name}"`,
  ).toBeVisible({ timeout: 10000 });
});

test("M8b: an uppercase search finds the product", async ({ page, request }) => {
  const allProducts = await getAllProducts(request);
  const product = allProducts.find((p) => p.name.length >= 6);
  expect(product, "a product with a name of 6+ chars").toBeTruthy();
  const name = product!.name;

  const catalogue = new CatalogPage(page);
  await catalogue.open();
  await catalogue.search(name.toUpperCase());
  await expect(
    page.locator('[data-test^="product-name"]').filter({ hasText: name }),
    `uppercase "${name.toUpperCase()}" should find "${name}"`,
  ).toBeVisible({ timeout: 10000 });
});

test("M8c: a mid-name substring finds the product", async ({ page, request }) => {
  // DEFECT-02: search matches word prefixes only, not anywhere in the name.
  // A substring from the middle of a name ("on P" from "Combination Pliers")
  // returns no results, contradicting the PO's answer.
  // Source: PO Day 19 — "matches anywhere in the name".
  test.fail();

  const allProducts = await getAllProducts(request);
  const product = allProducts.find((p) => p.name.length >= 10);
  expect(product, "a product with a name of 10+ chars").toBeTruthy();
  const name = product!.name;
  const mid = name.slice(Math.floor(name.length / 2), Math.floor(name.length / 2) + 4);

  const catalogue = new CatalogPage(page);
  await catalogue.open();
  await catalogue.search(mid);
  await expect(
    page.locator('[data-test^="product-name"]').filter({ hasText: name }),
    `mid-name substring "${mid}" should find "${name}"`,
  ).toBeVisible({ timeout: 10000 });
});
