/**
 * API helpers. The API is the oracle: every expected product, price and count
 * comes from here at test time. Nothing is hard-coded (plan rule, risk P2).
 */
import type { APIRequestContext } from "@playwright/test";

const apiBase = process.env.TOOLSHOP_API_URL ?? "https://api.practicesoftwaretesting.com";

export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
}

interface ProductsResponse {
  data: Product[];
  total?: number;
  current_page?: number;
  per_page?: number;
  last_page?: number;
}

export async function getProducts(request: APIRequestContext, params: Record<string, string> = {}): Promise<ProductsResponse> {
  const response = await request.get(`${apiBase}/products`, { params });
  if (!response.ok()) {
    throw new Error(`GET /products failed: ${response.status()}`);
  }
  const body = await response.json();
  if (Array.isArray(body)) {
    return { data: body, total: body.length };
  }
  return body as ProductsResponse;
}

export async function getAllProducts(request: APIRequestContext): Promise<Product[]> {
  // Walk the pages; the catalogue is small enough for this.
  const first = await getProducts(request, { page: "1" });
  const perPage = first.data.length;
  const total = first.total ?? first.data.length;
  const all = [...first.data];
  const lastPage = Math.ceil(total / Math.max(perPage, 1));
  for (let page = 2; page <= lastPage; page++) {
    const next = await getProducts(request, { page: String(page) });
    all.push(...next.data);
  }
  return all;
}

export async function searchProducts(request: APIRequestContext, q: string): Promise<Product[]> {
  // /products/search pages through results; walk them all.
  const response = await request.get(`${apiBase}/products/search`, { params: { q, page: "1" } });
  if (!response.ok()) {
    throw new Error(`GET /products/search failed: ${response.status()}`);
  }
  const body = await response.json();
  const firstPage = Array.isArray(body) ? body : (body.data ?? []);
  const all = [...firstPage];
  if (!Array.isArray(body) && body.last_page) {
    for (let page = 2; page <= body.last_page; page++) {
      const next = await request.get(`${apiBase}/products/search`, { params: { q, page: String(page) } });
      if (next.ok()) {
        const nb = await next.json();
        const items = Array.isArray(nb) ? nb : (nb.data ?? []);
        if (items.length === 0) break;
        all.push(...items);
      }
    }
  }
  return all;
}

/**
 * Pick a search term at test time: the word that appears in the most product
 * names, with the most distinct prices. Dynamic on every run, never fixed.
 */
export async function pickSearchTerm(products: Product[]): Promise<string> {
  const counts = new Map<string, { products: number; prices: Set<number> }>();
  for (const p of products) {
    const words = p.name.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
    for (const w of new Set(words)) {
      const entry = counts.get(w) ?? { products: 0, prices: new Set<number>() };
      entry.products += 1;
      entry.prices.add(p.price);
      counts.set(w, entry);
    }
  }
  let best = "";
  let bestScore = 0;
  for (const [word, { products, prices }] of counts) {
    // several products and several distinct prices is what M1 needs
    const score = products * 10 + prices.size * 5;
    if (products >= 2 && prices.size >= 2 && score > bestScore) {
      best = word;
      bestScore = score;
    }
  }
  if (!best) {
    throw new Error("no usable search term in the catalogue");
  }
  return best;
}
