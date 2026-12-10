import { Page, Locator, expect } from "@playwright/test";

/**
 * Page object for the catalogue page (plan, docs/test-plan.md).
 * Locators: role-based first, data-test where the markup offers no role.
 * No fixed waits: every read waits on a response or a visible condition.
 * The search request is a QUERY method, so waits match on URL, not method.
 */
export class CatalogPage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly sort: Locator;
  readonly names: Locator;
  readonly prices: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.getByRole("textbox", { name: /search/i }).first();
    this.searchButton = page.getByRole("button", { name: /^Search$/i });
    this.sort = page.getByRole("combobox").first();
    this.names = page.locator('[data-test^="product-name"]');
    this.prices = page.locator('[data-test="product-price"]');
  }

  async open() {
    await this.page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(this.names.first()).toBeVisible();
  }

  async sortBy(value: "name,asc" | "name,desc" | "price,asc" | "price,desc") {
    await this.sort.selectOption(value);
    await expect(this.sort).toHaveValue(value);
    // the grid reloads on an API query; match the API host, not the image
    // paths that also contain "/products"
    await this.page.waitForResponse(
      (r) => r.url().startsWith(process.env.TOOLSHOP_API_URL ?? "https://api.practicesoftwaretesting.com"),
      { timeout: 15000 },
    );
  }

  async search(term: string) {
    // wait for the search call itself, then for the grid to show a matching
    // product. The heading updates BEFORE the grid re-renders, so waiting on
    // the heading alone reads the stale grid (found on Day 19, M1).
    const searchResponse = this.page.waitForResponse(
      (r) => r.url().includes("/products/search"),
      { timeout: 15000 },
    );
    await this.searchInput.fill(term);
    await this.searchButton.click();
    await searchResponse;
    await expect(this.names.first()).toContainText(term, { ignoreCase: true, timeout: 10000 });
  }

  async readNames(): Promise<string[]> {
    await expect(this.names.first()).toBeVisible();
    return (await this.names.allInnerTexts()).map((t) => t.trim());
  }

  async readPrices(): Promise<number[]> {
    await expect(this.prices.first()).toBeVisible();
    return (await this.prices.allInnerTexts())
      .map((t) => parseFloat(t.replace(/[^0-9.]/g, "")))
      .filter((n) => !Number.isNaN(n));
  }
}
