import { chromium } from "@playwright/test";
import "dotenv/config";

const base = process.env.TOOLSHOP_URL ?? "https://practicesoftwaretesting.com";

const run = async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const calls: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("api.practicesoftwaretesting.com")) calls.push(`${r.method()} ${r.url().slice(-60)}`);
  });
  const names = () => page.locator('[data-test^="product-name"]');
  const noResults = () => page.getByText(/no products found/i);

  await page.goto(`${base}/`, { waitUntil: "domcontentloaded" });
  await names().first().waitFor({ timeout: 20000 });
  const untouchedCount = await names().count();
  console.log("untouched grid count:", untouchedCount);

  // ── spaces-only search ──
  await page.getByRole("textbox", { name: /search/i }).first().fill("   ");
  await page.getByRole("button", { name: /^Search$/i }).click();
  await page.waitForTimeout(2500);
  console.log("after spaces-only: count:", await names().count(), "| no-results:", await noResults().count(), "| calls:", calls.slice(-2));

  // ── special characters ──
  for (const term of ["%", "'", "%%%", "a%b"]) {
    calls.length = 0;
    await page.getByRole("textbox", { name: /search/i }).first().fill(term);
    await page.getByRole("button", { name: /^Search$/i }).click();
    await page.waitForTimeout(2500);
    const count = await names().count();
    const noRes = await noResults().count();
    const heading = await page.locator("h2,h3").allTextContents();
    console.log(`term ${JSON.stringify(term)}: count=${count} no-results=${noRes} calls=${calls.length} heading=${heading.filter(Boolean).slice(0,2)}`);
  }

  await browser.close();
};

run();
