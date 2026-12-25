import type { Page } from '@playwright/test';

export const widths = [
  { width: 1280, height: 800 },
  { width: 1024, height: 768 },
];

export async function openShowcase(page: Page) {
  await page.goto('/');
  await page.waitForSelector('#domain');
  await page.evaluate(() => document.fonts.ready);
}
