import { chromium } from "@playwright/test";
import "dotenv/config";

const base = process.env.TOOLSHOP_URL ?? "https://practicesoftwaretesting.com";

const readNames = (p: any): Promise<string[]> =>
  p.locator('[data-test^="product-name"]').allTextContents().then((ts: string[]) => ts.map((t) => t.trim()).filter(Boolean));

const waitForChange = async (p: any, before: string) => {
  for (let t = 0; t < 30; t++) {
    const cur = await readNames(p);
    if (cur.length > 0 && cur[0] !== before) return true;
    await p.waitForTimeout(300);
  }
  return false;
};

const run = async () => {
  const browser = await chromium.launch({ headless: true });
  const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto(base, { waitUntil: "domcontentloaded" });
  await p.locator('[data-test^="product-name"]').first().waitFor({ timeout: 20000 });

  const all: string[] = [];
  const buttons = p.locator(".pagination button").filter({ hasText: /^\d+$/ });
  const pageCount = await buttons.count();
  let prevFirst = "";
  for (let i = 1; i <= pageCount; i++) {
    await buttons.nth(i - 1).click();
    if (i > 1) {
      const changed = await waitForChange(p, prevFirst);
      if (!changed) console.log(`page ${i}: grid did not change`);
    }
    const pageNames = await readNames(p);
    prevFirst = pageNames[0];
    console.log(`page ${i}: ${pageNames.length} items, first=${pageNames[0]}`);
    all.push(...pageNames);
  }

  // the arrow from page 5
  await p.locator('[data-test="pagination-next"]').click({ force: true });
  const changed = await waitForChange(p, prevFirst);
  const arrowNames = await readNames(p);
  console.log(`arrow page: changed=${changed}, ${arrowNames.length} items, first=${arrowNames[0]}`);
  all.push(...arrowNames);

  console.log("total collected:", all.length, "unique:", new Set(all).size);

  // click the arrow again from the arrow page: is there a 7th?
  await p.locator('[data-test="pagination-next"]').click({ force: true });
  const changed2 = await waitForChange(p, arrowNames[0]);
  const p7 = await readNames(p);
  console.log(`arrow again: changed=${changed2}, ${p7.length} items, first=${p7[0]}`);

  await browser.close();
};

run();
