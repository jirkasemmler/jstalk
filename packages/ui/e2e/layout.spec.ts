import { expect, test } from '@playwright/test';
import { openScreen, screens, widths } from './helpers';

for (const size of widths) {
  test.describe(`AC14 laptop width ${size.width}`, () => {
    test.use({ viewport: size });

    for (const name of screens) {
      test(`${name}: no horizontal scroll and nothing overflows`, async ({ page }) => {
        await openScreen(page, name);
        const overflow = await page.evaluate(() => {
          const bad: string[] = [];
          if (document.documentElement.scrollWidth > window.innerWidth)
            bad.push('page scrolls horizontally');
          document
            .querySelectorAll<HTMLElement>('main td, main section, main button, main h1, main h2')
            .forEach((el) => {
              if (el.closest('.truncate')) return;
              if (el.scrollWidth > el.clientWidth + 1)
                bad.push(`${el.tagName} ${el.textContent?.slice(0, 30)}`);
            });
          return bad;
        });
        expect(overflow).toEqual([]);
      });
    }

    test('work list: widest wait fits on one line, promise on one line, calls placement', async ({
      page,
    }) => {
      await openScreen(page, 'worklist');
      const widest = page.locator('[data-level]', { hasText: '9 h 59 min' }).first();
      const box = await widest.evaluate((el) => {
        const aria = el.querySelector('span[aria-hidden]') as HTMLElement;
        const cell = el as HTMLElement;
        const line = parseFloat(getComputedStyle(aria).lineHeight);
        return {
          lines: Math.round(aria.getBoundingClientRect().height / line),
          fits: cell.scrollWidth <= cell.clientWidth + 1,
        };
      });
      expect(box).toEqual({ lines: 1, fits: true });

      const promise = page.getByText(
        'Promised: Check whether the fabric sample is in stock, by tomorrow',
      );
      const lh = await promise.evaluate((el) => ({
        h: el.getBoundingClientRect().height,
        line: parseFloat(getComputedStyle(el).lineHeight),
      }));
      expect(lh.h).toBeLessThanOrEqual(lh.line + 1);

      const callsColumnShown = await page
        .locator('td', { hasText: /^3 calls$/ })
        .first()
        .isVisible();
      const inCustomerCell = await page.getByText(/\+48601234567, 3 calls/).isVisible();
      if (size.width >= 1280) {
        expect(callsColumnShown).toBe(true);
      } else {
        expect(callsColumnShown).toBe(false);
        expect(inCustomerCell).toBe(true);
      }
    });
  });
}
