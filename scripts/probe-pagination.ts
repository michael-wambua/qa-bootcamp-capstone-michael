import { chromium } from "@playwright/test";
import "dotenv/config";

const base = process.env.TOOLSHOP_URL ?? "https://practicesoftwaretesting.com";

const run = async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  page.on("request", (r) => {
    if (r.url().includes("api.practicesoftwaretesting.com")) console.log("REQ", r.method(), r.url().slice(30));
  });
  page.on("response", (r) => {
    if (r.url().includes("api.practicesoftwaretesting.com")) console.log("RES", r.status(), r.url().slice(30));
  });

  await page.goto(`${base}/`, { waitUntil: "domcontentloaded" });
  await page.locator('[data-test^="product-name"]').first().waitFor({ timeout: 20000 });

  const next = page.locator('[data-test="pagination-next"]');
  console.log("next count:", await next.count(), "enabled:", await next.isEnabled());
  for (let i = 0; i < 3; i++) {
    await next.click();
    await page.waitForTimeout(2500);
    const names = await page.locator('[data-test^="product-name"]').allTextContents();
    console.log(`after click ${i + 1}: count=${names.length} first=${names[0]?.trim()}`);
  }

  // is there a disabled state at the end? count page buttons
  const pageButtons = await page.locator('[data-test*="pagination"] button, .pagination button').allTextContents();
  console.log("pagination buttons:", pageButtons.map((t) => t.trim()).filter(Boolean));

  await browser.close();
};

run();
