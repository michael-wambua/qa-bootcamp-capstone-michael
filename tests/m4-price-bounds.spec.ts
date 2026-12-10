/**
 * M4, M15, M16 (plan: docs/test-plan.md) — price range bounds at the API.
 * Risk 4 (Medium/High).
 *
 * M4:  products priced exactly at min and max are included.
 * M15: products just outside the bounds are excluded.
 * M16: min equals max returns only products at that price.
 *
 * Expected result source: A5, settled by the PO's Day 19 answer (both ends
 * included), and the brief R3. The unfiltered catalogue is the oracle;
 * bounds are real product prices at test time, nothing hard-coded.
 */
import { test, expect, APIRequestContext } from "@playwright/test";

const API = process.env.TOOLSHOP_API_URL ?? "https://api.practicesoftwaretesting.com";

type Product = { id: number; name: string; price: number };

async function fetchAll(request: APIRequestContext, params: Record<string, string> = {}) {
  const products: Product[] = [];
  let page = 1;
  let lastPage = 1;
  do {
    const res = await request.get(`${API}/products`, {
      params: { ...params, page },
      headers: { Accept: "application/json" },
    });
    expect(res.status(), `GET /products ${JSON.stringify(params)} page=${page}`).toBe(200);
    const body = await res.json();
    lastPage = body.last_page;
    for (const p of body.data) products.push({ id: p.id, name: p.name, price: Number(p.price) });
    page++;
  } while (page <= lastPage && page <= 50); // safety cap, not a count
  return products;
}

const between = (lo: number, hi: number) => ({ between: `price,${lo},${hi}` });
const cents = (n: number) => Number(n.toFixed(2));

let all: Product[];
let lo: number;
let hi: number;

test.beforeAll(async ({ request }) => {
  all = await fetchAll(request);
  const prices = [...new Set(all.map((p) => p.price))].sort((a, b) => a - b);
  // Real prices from the live catalogue: roughly the 25th and 75th percentile
  lo = prices[Math.floor(prices.length * 0.25)];
  hi = prices[Math.floor(prices.length * 0.75)];
});

test("M4: products priced exactly at min and max are included", async ({ request }) => {
  const got = await fetchAll(request, between(lo, hi));
  const expected = all.filter((p) => p.price >= lo && p.price <= hi);

  for (const p of got) expect(p.price, `${p.name} within ${lo}-${hi}`).toBeGreaterThanOrEqual(lo);
  for (const p of got) expect(p.price, `${p.name} within ${lo}-${hi}`).toBeLessThanOrEqual(hi);

  const atBounds = all.filter((p) => p.price === lo || p.price === hi);
  expect(atBounds.length).toBeGreaterThan(0);
  const gotIds = new Set(got.map((p) => p.id));
  for (const p of atBounds) expect(gotIds.has(p.id), `${p.name} at ${p.price} is included`).toBe(true);

  expect(gotIds.size).toBe(expected.length);
});

test("M15: products just outside the bounds are excluded", async ({ request }) => {
  const newHi = cents(hi - 0.01);
  const newLo = cents(lo + 0.01);
  const got = await fetchAll(request, between(newLo, newHi));

  const gotIds = new Set(got.map((p) => p.id));
  for (const p of all.filter((p) => p.price === hi)) {
    expect(gotIds.has(p.id), `${p.name} at ${hi} is above max ${newHi}`).toBe(false);
  }
  for (const p of all.filter((p) => p.price === lo)) {
    expect(gotIds.has(p.id), `${p.name} at ${lo} is below min ${newLo}`).toBe(false);
  }
  for (const p of got) {
    expect(p.price).toBeGreaterThanOrEqual(newLo);
    expect(p.price).toBeLessThanOrEqual(newHi);
  }
});

test("M16: min equals max returns only products at that price", async ({ request }) => {
  const got = await fetchAll(request, between(lo, lo));
  const expected = all.filter((p) => p.price === lo);
  expect(expected.length).toBeGreaterThan(0);
  expect(new Set(got.map((p) => p.id))).toEqual(new Set(expected.map((p) => p.id)));
});
