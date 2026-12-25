import { test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { openShowcase, widths } from './helpers';

const out = 'showcase/screenshots';
mkdirSync(out, { recursive: true });

for (const size of widths) {
  test.describe(`screenshots ${size.width}`, () => {
    test.use({ viewport: size });

    for (const section of ['tokens', 'base', 'domain', 'providers']) {
      test(`section ${section}`, async ({ page }) => {
        await openShowcase(page);
        await page
          .locator(`#${section}`)
          .screenshot({ path: `${out}/section-${section}-${size.width}.png` });
      });
    }

    test('dialogs open', async ({ page }) => {
      await openShowcase(page);
      await page.getByRole('button', { name: 'Open close case dialog' }).click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${out}/dialog-close-case-${size.width}.png` });
    });

    test('call back dialog', async ({ page }) => {
      await openShowcase(page);
      await page.getByRole('button', { name: 'Open call back dialog' }).click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${out}/dialog-call-back-${size.width}.png` });
    });

    test('handover dialog with the list open', async ({ page }) => {
      await openShowcase(page);
      await page.getByRole('button', { name: 'Open hand over dialog' }).click();
      await page.getByRole('combobox').click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${out}/dialog-handover-open-${size.width}.png` });
    });
  });
}
