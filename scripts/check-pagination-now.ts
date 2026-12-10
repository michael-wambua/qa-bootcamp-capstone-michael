import { chromium, request as pwRequest } from "@playwright/test";
import "dotenv/config";
import * as fs from "fs";

const base = process.env.TOOLSHOP_URL ?? "https://practicesoftwaretesting.com";
const API = process.env.TOOLSHOP_API_URL ?? "https://api.practicesoftwaretesting.com";

const run = async () => {
  fs.mkdirSync("docs/evidence", { recursive: true });

  // current API state
  const ctx = await pwRequest.newContext();
  const r = await ctx.get(`${API}/products`, { params: { page: 1 }, headers: { Accept: "application/json" } });
  const body = await r.json();
  console.log("API now: total", body.total, "last_page", body.last_page, "per_page", body.per_page);
  await ctx.dispose();

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

  await page.goto(`${base}/`, { waitUntil: "domcontentloaded" });
  await page.locator('[data-test^="product-name"]').first().waitFor({ timeout: 20000 });
  await page.waitForTimeout(1500);

  const buttons = page.locator(".pagination button").filter({ hasText: /^\d+$/ });
  const count = await buttons.count();
  const labels = await buttons.allTextContents();
  console.log("UI page buttons:", count, JSON.stringify(labels));

  // navigate to the last numbered page, then screenshot the pagination
  if (count > 0) {
    const before = (await page.locator('[data-test^="product-name"]').allTextContents())[0];
    await buttons.last().click();
    for (let t = 0; t < 25; t++) {
      const after = (await page.locator('[data-test^="product-name"]').allTextContents())[0];
      if (after && after !== before) break;
      await page.waitForTimeout(300);
    }
    // scroll to bring pagination into view without going to the footer
    await page.locator(".pagination").first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.screenshot({ path: "docs/evidence/d04-pagination-current.png", fullPage: false });
    const nextBtn = page.locator('[data-test="pagination-next"]');
    const isEnabled = await nextBtn.isEnabled().catch(() => false);
    console.log("next-arrow enabled on last page:", isEnabled);
    const names = await page.locator('[data-test^="product-name"]').allTextContents();
    console.log("last page product count:", names.length, "first:", names[0]);
  }

  await browser.close();
};

run();
