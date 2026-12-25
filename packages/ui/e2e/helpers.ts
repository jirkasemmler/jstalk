import type { Page } from '@playwright/test';

export const widths = [
  { width: 1280, height: 800 },
  { width: 1024, height: 768 },
];
export const screens = ['worklist', 'timeline', 'timeline-none', 'customers', 'auth', 'control'];

export async function openScreen(page: Page, name: string) {
  await page.goto(`/#/screen/${name}`);
  await page.waitForSelector(`[data-screen="${name}"]`);
  await page.evaluate(() => document.fonts.ready);
}

export async function openShowcase(page: Page) {
  await page.goto('/');
  await page.waitForSelector('#domain');
  await page.evaluate(() => document.fonts.ready);
}
