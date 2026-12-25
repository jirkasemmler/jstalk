import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openScreen, openShowcase, screens, widths } from './helpers';

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

for (const size of widths) {
  test.describe(`AC12 axe at ${size.width}`, () => {
    test.use({ viewport: size });

    test('showcase page has no violations', async ({ page }) => {
      await openShowcase(page);
      const r = await new AxeBuilder({ page }).withTags(tags).analyze();
      expect(
        r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
      ).toEqual([]);
    });

    for (const name of screens) {
      test(`screen ${name} has no violations`, async ({ page }) => {
        await openScreen(page, name);
        const r = await new AxeBuilder({ page }).withTags(tags).analyze();
        expect(
          r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
        ).toEqual([]);
      });
    }

    for (const label of [
      'close case dialog',
      'hand over dialog',
      'promise dialog',
      'note dialog',
      'call back dialog',
    ]) {
      test(`open ${label} has no violations`, async ({ page }) => {
        await openShowcase(page);
        await page.getByRole('button', { name: `Open ${label}` }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        await page.waitForTimeout(400); // let the open animation finish before measuring contrast
        const r = await new AxeBuilder({ page }).withTags(tags).analyze();
        expect(
          r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
        ).toEqual([]);
      });
    }
  });
}
