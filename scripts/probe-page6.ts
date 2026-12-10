import { chromium } from "@playwright/test";
import "dotenv/config";
const base = process.env.TOOLSHOP_URL ?? "https://practicesoftwaretesting.com";

const run = async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.locator('[data-test^="product-name"]').first().waitFor({ timeout: 20000 });

  // click through with the next arrow until it stops changing
  const names: string[] = [];
  let clicks = 0;
  for (;;) {
    const pageNames = (await page.locator('[data-test^="product-name"]').allTextContents()).map((n) => n.trim()).filter(Boolean);
    names.push(...pageNames);
    const before = pageNames[0];
    const next = page.locator('[data-test="pagination-next"]');
    if (!(await next.count()) || !(await next.isEnabled())) {
      console.log("next disabled after", clicks, "clicks");
      break;
    }
    await next.click();
    clicks++;
    let changed = false;
    for (let t = 0; t < 25; t++) {
      const after = (await page.locator('[data-test^="product-name"]').allTextContents())[0];
      if (after && after !== before) {
        changed = true;
        break;
      }
      await page.waitForTimeout(300);
    }
    if (!changed) {
      console.log("grid stopped changing after", clicks, "clicks");
      break;
    }
    if (clicks > 10) break;
  }
  console.log("total names via next-arrow walk:", names.length, "unique:", new Set(names).size);
  await browser.close();
};
run();
