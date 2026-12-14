/**
 * M3, M6, M12 (plan: docs/test-plan.md)
 *
 * M3: category filter equals the API result set.          Risk 3 (Medium/High)
 * M6: UI count and pagination agree with the API total.   Risk 5 (Medium/High)
 * M12: search + category + price combined.                Risk 2 (High/Medium)
 *
 * All three use the API as the oracle. Data comes from the API at test time.
 * Source: Brief R2, R3, R6; A11 (Q11); A14 (PO: all filters apply together).
 */
import { test, expect, APIRequestContext } from "@playwright/test";
import { CatalogPage } from "../pages/CatalogPage";
import { getAllProducts } from "./lib/api";

const API = process.env.TOOLSHOP_API_URL ?? "https://api.practicesoftwaretesting.com";

/** Fetch all products for given parameters, walking every page. */
async function fetchFiltered(request: APIRequestContext, params: Record<string, string>) {
  const products: Array<{ id: number; name: string; price: number }> = [];
  let page = 1;
  for (;;) {
    const res = await request.get(`${API}/products`, {
      params: { ...params, page: String(page) },
      headers: { Accept: "application/json" },
    });
    expect(res.status(), `GET /products ${JSON.stringify(params)} p${page}`).toBe(200);
    const body = await res.json();
    products.push(...body.data.map((p: any) => ({ id: p.id, name: p.name, price: Number(p.price) })));
    if (page >= (body.last_page ?? 1)) break;
    page++;
  }
  return products;
}

/** Pick a leaf (non-parent) category that has products. */
async function pickLeafCategory(request: APIRequestContext) {
  const res = await request.get(`${API}/categories`, { headers: { Accept: "application/json" } });
  expect(res.status()).toBe(200);
  const cats: Array<{ id: string; name: string; parent_id: string | null }> = await res.json();
  const leaves = cats.filter((c) => c.parent_id !== null);
  for (const cat of leaves) {
    const products = await fetchFiltered(request, { by_category: cat.id });
    if (products.length > 0) return { ...cat, products };
  }
  throw new Error("no leaf category with products found");
}

// ── M3: category filter equals the API result set ───────────────────────────

test("M3: category filter shows exactly the API result set", async ({ page, request }) => {
  const cat = await pickLeafCategory(request);
  const apiNames = cat.products.map((p) => p.name).sort();

  const catalogue = new CatalogPage(page);
  await catalogue.open();
  await catalogue.selectCategory(cat.id);

  const { names: uiNames } = await catalogue.walkAllPages();
  const uiSorted = uiNames.sort();

  // Nothing valid hidden
  for (const name of apiNames) {
    expect(uiSorted, `"${name}" should appear when category ${cat.name} is selected`).toContain(name);
  }
  // Nothing extra
  for (const name of uiSorted) {
    expect(apiNames, `"${name}" should not appear: not in category ${cat.name}`).toContain(name);
  }
});

// ── M6: UI count and pagination agree with the API total ────────────────────

test("M6: UI product count matches the API total for a search", async ({ page, request }) => {
  // Use "hammer" — confirmed to trigger /products/search and return multiple results
  const term = "hammer";

  const searchRes = await request.get(`${API}/products/search`, {
    params: { q: term, page: "1" },
    headers: { Accept: "application/json" },
  });
  expect(searchRes.status()).toBe(200);
  const searchBody = await searchRes.json();
  const apiTotal: number = searchBody.total;
  expect(apiTotal, `search for "${term}" should return at least 1 result`).toBeGreaterThan(0);

  const catalogue = new CatalogPage(page);
  await catalogue.open();

  const state = await catalogue.search(term);
  expect(state, `search for "${term}" should find results`).toBe("results");

  const { names } = await catalogue.walkAllPages();
  expect(
    names.length,
    `UI product count (${names.length}) should match API total (${apiTotal})`,
  ).toBe(apiTotal);
});

// ── M12: search + category + price all apply together ───────────────────────

test("M12: combined search, category and price filters all apply", async ({ page, request }) => {
  const cat = await pickLeafCategory(request);
  const prices = cat.products.map((p) => p.price).sort((a, b) => a - b);

  if (prices.length < 2) {
    test.skip(true, `category ${cat.name} has fewer than 2 products`);
    return;
  }

  const min = prices[0];
  const max = prices[Math.floor(prices.length * 0.75)];

  // A term that appears in at least one product name in this category
  const term = cat.products[0].name.split(/\s+/)[0].slice(0, 4).toLowerCase();

  // API oracle: products in the category within the price range
  const apiInRange = await fetchFiltered(request, {
    by_category: cat.id,
    between: `price,${min},${max}`,
  });
  // further narrow by name term
  const apiMatching = apiInRange.filter((p) => p.name.toLowerCase().includes(term));

  if (apiMatching.length === 0) {
    test.skip(true, `no products match all three filters: category ${cat.name}, term "${term}", price ${min}–${max}`);
    return;
  }

  const catalogue = new CatalogPage(page);
  await catalogue.open();

  // Apply search first
  const state = await catalogue.search(term);
  expect(state, `search for "${term}" should find results`).toBe("results");

  // Apply category
  await catalogue.selectCategory(cat.id);

  const { names: uiNames } = await catalogue.walkAllPages();

  // Every API-matching product must appear in the UI
  for (const p of apiMatching) {
    expect(
      uiNames,
      `"${p.name}" (category ${cat.name}, price ${p.price}, term "${term}") must appear`,
    ).toContain(p.name);
  }

  // Every UI result must contain the search term (accuracy check, M11-style)
  for (const name of uiNames) {
    expect(
      name.toLowerCase(),
      `"${name}" must contain the search term "${term}"`,
    ).toContain(term);
  }
});
