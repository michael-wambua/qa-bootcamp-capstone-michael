/**
 * M9a (plan: docs/test-plan.md) — special characters are plain text and
 * never break the search. Risk 17 (High impact, Medium likelihood).
 * API layer: the UI half of "never breaks the page" is checked by hand.
 *
 * Expected result source: the PO's Day 19 answer ("special characters are
 * treated as plain text, and they must never break the page").
 */
import { test, expect } from "@playwright/test";

const API = process.env.TOOLSHOP_API_URL ?? "https://api.practicesoftwaretesting.com";

const terms = ["%", "_", "'", '"', "\\", "<script>", "a%b", "--", ";"];

for (const term of terms) {
  test(`M9a: special character search ${JSON.stringify(term)} never breaks and is plain text`, async ({ request }) => {
    const res = await request.get(`${API}/products/search`, {
      params: { q: term },
      headers: { Accept: "application/json" },
    });

    // Never a server error, always a parseable body
    expect(res.status(), `status for q=${term}`).toBeLessThan(500);
    const body = await res.json();

    // Plain text: any result must contain the literal term, so "%" or "_"
    // are not wildcards
    for (const p of body.data ?? []) {
      expect(p.name.toLowerCase(), `${p.name} should contain literal ${term}`).toContain(term.toLowerCase());
    }
  });
}
