import { test, expect } from '@playwright/test';

test('smoke: the Toolshop home page loads', async ({ page }) => {
  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('load').catch(() => {});
  expect(response?.ok()).toBeTruthy();
});
