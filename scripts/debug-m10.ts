import { chromium, request as pwRequest } from "@playwright/test";
import "dotenv/config";

const base = process.env.TOOLSHOP_URL ?? "https://practicesoftwaretesting.com";
const API = process.env.TOOLSHOP_API_URL ?? "https://api.practicesoftwaretesting.com";

const run = async () => {
  const ctx = await pwRequest.newContext();
  const all: Array<{ name: string; price: number }> = [];
  let page = 1;
  for (;;) {
    const res = await ctx.get(`${API}/products`, { params: { page }, headers: { Accept: "application/json" } });
    const body = await res.json();
    all.push(...body.data.map((p: any) => ({ name: p.name, price: Number(p.price) })));
    if (page >= body.last_page) break;
    page++;
  }
  console.log("API total:", all.length);

  const browser = await chromium.launch({ headless: true });
  const p = await browser.newPage();
  await p.goto(base, { waitUntil: "domcontentloaded" });
  await p.locator('[data-test^="product-name"]').first().waitFor({ timeout: 20000 });

  const buttons = p.locator(".pagination button").filter({ hasText: /^\d+$/ });
  const pageCount = await buttons.count();
  console.log("UI page buttons:", pageCount);
  const names: string[] = [];
  for (let i = 1; i <= pageCount; i++) {
    if (i > 1) {
      const before = (await p.locator('[data-test^="product-name"]').allTextContents())[0];
      await buttons.nth(i - 1).click();
      for (let t = 0; t < 25; t++) {
        const after = (await p.locator('[data-test^="product-name"]').allTextContents())[0];
        if (after && after !== before) break;
        await p.waitForTimeout(300);
      }
    }
    const pageNames = (await p.locator('[data-test^="product-name"]').allTextContents())
      .map((n: string) => n.trim()).filter(Boolean);
    console.log(`page ${i}: ${pageNames.length} items, first=${pageNames[0]}`);
    names.push(...pageNames);
  }
  console.log("UI total:", names.length, "unique:", new Set(names).size);
  const apiSet = new Set(all.map((x) => x.name));
  const missing = [...apiSet].filter((n) => !names.includes(n));
  const extra = [...new Set(names)].filter((n) => !apiSet.has(n));
  console.log("in API not UI:", JSON.stringify(missing));
  console.log("in UI not API:", JSON.stringify(extra));
  await browser.close();
};

run();
