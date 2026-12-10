import { chromium } from "@playwright/test";
import "dotenv/config";
import * as fs from "fs";

const base = process.env.TOOLSHOP_URL ?? "https://practicesoftwaretesting.com";

const run = async () => {
  fs.mkdirSync("docs/evidence", { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

  // ── C1: empty search box after a search ──
  await page.goto(`${base}/`, { waitUntil: "domcontentloaded" });
  await page.locator('[data-test^="product-name"]').first().waitFor({ timeout: 20000 });
  await page.getByRole("textbox", { name: /search/i }).first().fill("hammer");
  await page.getByRole("button", { name: /^Search$/i }).click();
  await page.locator('[data-test^="product-name"]').first().waitFor({ timeout: 15000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "docs/evidence/c1-empty-search-box.png", fullPage: false });

  // ── DEFECT-04: unfiltered catalogue on page 5, showing pagination buttons 1–5 ──
  await page.goto(`${base}/`, { waitUntil: "domcontentloaded" });
  await page.locator('[data-test^="product-name"]').first().waitFor({ timeout: 20000 });
  await page.waitForTimeout(1500);

  const buttons = page.locator(".pagination button").filter({ hasText: /^\d+$/ });
  const count = await buttons.count();
  for (let i = 1; i <= count; i++) {
    const before = (await page.locator('[data-test^="product-name"]').allTextContents())[0];
    await buttons.nth(i - 1).click();
    for (let t = 0; t < 25; t++) {
      const after = (await page.locator('[data-test^="product-name"]').allTextContents())[0];
      if (after && after !== before) break;
      await page.waitForTimeout(300);
    }
  }
  // scroll to the bottom so the pagination is visible
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(800);
  await page.screenshot({ path: "docs/evidence/d04-pagination-page5.png", fullPage: false });

  await browser.close();
  console.log("evidence captured, page button count was:", count);
};

run();
