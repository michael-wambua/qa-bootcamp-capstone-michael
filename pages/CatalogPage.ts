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

  async search(term: string): Promise<"results" | "none"> {
    // wait for the search call itself, then for the grid to show a matching
    // product OR the no-results message. The heading updates BEFORE the grid
    // re-renders, so waiting on the heading alone reads the stale grid
    // (found on Day 19, M1). The search request is a QUERY method, so the
    // wait matches on URL, not method.
    const searchResponse = this.page.waitForResponse(
      (r) => r.url().includes("/products/search"),
      { timeout: 15000 },
    );
    await this.searchInput.fill(term);
    await this.searchButton.click();
    await searchResponse;
    const holder: { state: "results" | "none" | "pending" } = { state: "pending" };
    await expect(async () => {
      holder.state = await this.searchState(term);
      expect(["results", "none"]).toContain(holder.state);
    }).toPass({ timeout: 10000 });
    return holder.state as "results" | "none";
  }

  private async searchState(term: string): Promise<"results" | "none" | "pending"> {
    if ((await this.page.getByText(/no products found/i).count()) > 0) {
      return "none";
    }
    const first = await this.names.first().textContent().catch(() => null);
    if (first && first.toLowerCase().includes(term.trim().toLowerCase())) {
      return "results";
    }
    return "pending";
  }

  async noResultsVisible(): Promise<boolean> {
    return (await this.page.getByText(/no products found/i).count()) > 0;
  }

  async gridCount(): Promise<number> {
    return this.names.count();
  }

  private paginationNext(): Locator {
    return this.page.locator('[data-test="pagination-next"]');
  }

  /**
   * Walk every page of results by clicking the numbered page buttons,
   * returning all names and prices. Settles on the grid actually changing
   * (first product name differs), never on a timer or a network event,
   * because the pagination request is a custom QUERY method and the
   * next-button state is unreliable on the last page.
   */
  async walkAllPages(): Promise<{ names: string[]; prices: number[]; pages: number }> {
    const names: string[] = [];
    const prices: number[] = [];
    const pageButtons = this.page.locator(".pagination button").filter({ hasText: /^\d+$/ });
    const pageCount = await pageButtons.count();
    // if there's no pagination the results fit one page
    if (pageCount === 0) {
      await expect(this.names.first()).toBeVisible({ timeout: 10000 });
      return { names: await this.readNames(), prices: await this.readPrices(), pages: 1 };
    }

    for (let pageIndex = 1; pageIndex <= pageCount; pageIndex++) {
      if (pageIndex > 1) {
        const firstNameBefore = (await this.readNames())[0];
        await pageButtons.nth(pageIndex - 1).click();
        if (pageCount > 1) {
          // the grid re-renders when the page changes
          await expect(async () => {
            const firstNameAfter = (await this.readNames())[0];
            expect(firstNameAfter).not.toBe(firstNameBefore);
          }).toPass({ timeout: 10000 });
        }
      }
      await expect(this.names.first()).toBeVisible();
      names.push(...(await this.readNames()));
      prices.push(...(await this.readPrices()));
    }
    return { names, prices, pages: pageCount };
  }

  async selectCategory(categoryId: string): Promise<void> {
    const checkbox = this.page.locator(`input[name="category_id"][value="${categoryId}"]`);
    await expect(checkbox, `category checkbox ${categoryId}`).toBeVisible({ timeout: 10000 });
    // wait for the products query that fires after checking the box
    const responsePromise = this.page.waitForResponse(
      (r) => r.url().startsWith(process.env.TOOLSHOP_API_URL ?? "https://api.practicesoftwaretesting.com") && !r.url().includes("/search"),
      { timeout: 15000 },
    );
    await checkbox.check();
    await responsePromise;
    await expect(this.names.first()).toBeVisible({ timeout: 10000 });
  }

  async visibleProductCount(): Promise<number> {
    // count across all pages by walking them
    const { names } = await this.walkAllPages();
    return names.length;
  }

  async pageButtonCount(): Promise<number> {
    const buttons = this.page.locator(".pagination button").filter({ hasText: /^\d+$/ });
    return buttons.count();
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
