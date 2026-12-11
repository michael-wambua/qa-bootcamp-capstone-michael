/**
 * M2 (plan: docs/test-plan.md) — sort by name and by price, both directions,
 * across all pages. API layer: the API is the product under test here.
 *
 * Expected result: for each of name,asc / name,desc / price,asc / price,desc,
 * the full result set (every page) is ordered by that field; ids are unique
 * across pages; the number of products collected equals the API total.
 * Source: Brief R4, R5; A16 (Q15 unanswered); PO answer: sort applies to all
 * results. Price ties are not asserted (A21).
 *
 * Creates no data, so there is nothing to clean up.
 */
import { test, expect, APIRequestContext } from "@playwright/test";

const API = process.env.TOOLSHOP_API_URL ?? "https://api.practicesoftwaretesting.com";

type Product = { id: number; name: string; price: number };

// Read every page of GET /products for one sort value. Nothing hard-coded:
// the last page and total come from the response itself.
async function fetchAll(request: APIRequestContext, sort: string) {
  const products: Product[] = [];
  let page = 1;
  let lastPage = 1;
  let total = 0;
  do {
    const res = await request.get(`${API}/products`, {
      params: { sort, page },
      headers: { Accept: "application/json" },
    });
    expect(res.status(), `GET /products sort=${sort} page=${page}`).toBe(200);
    const body = await res.json();
    lastPage = body.last_page;
    total = body.total;
    for (const p of body.data) {
      products.push({ id: p.id, name: p.name, price: Number(p.price) });
    }
    page++;
  } while (page <= lastPage && page <= 50); // safety cap, not a count
  return { products, total, lastPage };
}

const cases = [
  { id: "name,asc", field: "name", dir: "asc" },
  { id: "name,desc", field: "name", dir: "desc" },
  { id: "price,asc", field: "price", dir: "asc" },
  { id: "price,desc", field: "price", dir: "desc" },
] as const;

for (const c of cases) {
  test(`M2: sort ${c.id} orders all results across all pages`, async ({ request }) => {
    // DEFECT-07: when sorted by price ascending, 4 of 64 product ids appear on
    // two pages each. The API reports total:64 but only 60 unique ids are returned.
    // This is a pagination-with-sort defect on the shared catalogue (grown to 64
    // products through injected test data). The test is correct.
    // Expected: ids unique == total. Source: A11 (Q11), brief R6.
    if (c.id === "price,asc") test.fail();
    const { products, total, lastPage } = await fetchAll(request, c.id);

    // Completeness: every page read, no duplicates, count equals the API total
    expect(lastPage, "catalogue should span more than one page").toBeGreaterThan(1);
    expect(products.length).toBe(total);
    expect(new Set(products.map((p) => p.id)).size, "ids unique across pages").toBe(total);

    // Order: property check, ties allowed (A21)
    for (let i = 1; i < products.length; i++) {
      const prev = products[i - 1];
      const cur = products[i];
      if (c.field === "price") {
        if (c.dir === "asc") {
          expect(cur.price, `price ${i} (${cur.name}) vs ${i - 1} (${prev.name})`).toBeGreaterThanOrEqual(prev.price);
        } else {
          expect(cur.price, `price ${i} (${cur.name}) vs ${i - 1} (${prev.name})`).toBeLessThanOrEqual(prev.price);
        }
      } else {
        const cmp = prev.name.localeCompare(cur.name, "en", { sensitivity: "base" });
        if (c.dir === "asc") {
          expect(cmp, `"${prev.name}" should not come after "${cur.name}"`).toBeLessThanOrEqual(0);
        } else {
          expect(cmp, `"${prev.name}" should not come before "${cur.name}"`).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });
}
