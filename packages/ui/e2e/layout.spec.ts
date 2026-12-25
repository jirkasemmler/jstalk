import { expect, test } from '@playwright/test';
import { openShowcase, widths } from './helpers';

for (const size of widths) {
  test.describe(`AC14 laptop width ${size.width}`, () => {
    test.use({ viewport: size });

    test('no horizontal scroll and no component overflows', async ({ page }) => {
      await openShowcase(page);
      const overflow = await page.evaluate(() => {
        const bad: string[] = [];
        if (document.documentElement.scrollWidth > window.innerWidth)
          bad.push('page scrolls horizontally');
        document
          .querySelectorAll<HTMLElement>(
            ['td', 'section', 'button', 'header', 'h1', 'h2', '[role="group"]']
              .map((el) => `[data-state] ${el}`)
              .join(),
          )
          .forEach((el) => {
            if (el.closest('.truncate')) return;
            if (el.scrollWidth > el.clientWidth + 1)
              bad.push(`${el.tagName} ${el.textContent?.slice(0, 30)}`);
          });
        return bad;
      });
      expect(overflow).toEqual([]);
    });

    for (const width of [1280, 1024]) {
      test(`case rows in a page ${width} wide: wait and promise on one line, calls placement`, async ({
        page,
      }) => {
        await openShowcase(page);
        const rows = page.locator(`#caserow--widths [data-page-width="${width}"]`);
        const box = await rows
          .locator('[data-level]', { hasText: '9 h 59 min' })
          .evaluate((cell) => {
            const text = cell.querySelector('span[aria-hidden]') as HTMLElement;
            const line = parseFloat(getComputedStyle(text).lineHeight);
            return {
              lines: Math.round(text.getBoundingClientRect().height / line),
              fits: cell.scrollWidth <= cell.clientWidth + 1,
            };
          });
        expect(box).toEqual({ lines: 1, fits: true });

        const promise = rows.getByText(
          'Promised: Check whether the fabric sample is in stock, by tomorrow',
        );
        const lh = await promise.evaluate((el) => ({
          h: el.getBoundingClientRect().height,
          line: parseFloat(getComputedStyle(el).lineHeight),
        }));
        expect(lh.h).toBeLessThanOrEqual(lh.line + 1);

        const callsColumn = rows.locator('td', { hasText: /^3 calls$/ });
        const inCustomerCell = rows.getByText(/^, 3 calls$/);
        await expect(callsColumn).toBeVisible({ visible: width === 1280 });
        await expect(inCustomerCell).toBeVisible({ visible: width === 1024 });
      });
    }

    test('waiting time column: one line, bars in line, space before the customer', async ({
      page,
    }) => {
      await openShowcase(page);
      const rows = await page.locator('#caserow--waits tr').evaluateAll((trs) =>
        trs.map((tr) => {
          const [waitCell, customerCell] = tr.querySelectorAll('td');
          const wait = waitCell!.querySelector<HTMLElement>('[data-level]')!;
          const text = wait.querySelector<HTMLElement>('span[aria-hidden]')!;
          const bars = wait.querySelector<HTMLElement>('[data-gauge]')!;
          const name = customerCell!.querySelector('button, a')!;
          const column = waitCell!.getBoundingClientRect();
          const t = text.getBoundingClientRect();
          const b = bars.getBoundingClientRect();
          return {
            text: text.textContent,
            lines: Math.round(t.height / parseFloat(getComputedStyle(text).lineHeight)),
            fits: wait.scrollWidth <= wait.clientWidth,
            textToBars: b.left - t.right,
            barsLeft: b.left,
            barsToEdge: column.right - b.right,
            toCustomer: name.getBoundingClientRect().left - column.right,
            columnWidth: column.width,
            colourToEdge: column.right - wait.getBoundingClientRect().right,
          };
        }),
      );
      expect(rows.map((r) => r.text)).toEqual([
        'under 1 min',
        '47 h',
        '2 min',
        '9 h 59 min',
        '59 min',
        '1000 d',
      ]);
      for (const row of rows) {
        expect(row.lines, row.text!).toBe(1);
        expect(row.fits, row.text!).toBe(true);
        expect(row.textToBars, row.text!).toBeGreaterThanOrEqual(4);
        expect(row.barsToEdge, row.text!).toBeGreaterThanOrEqual(12);
        expect(row.toCustomer, row.text!).toBeGreaterThanOrEqual(24);
        expect(Math.abs(row.barsLeft - rows[0]!.barsLeft), row.text!).toBeLessThanOrEqual(1);
        expect(Math.abs(row.columnWidth - rows[0]!.columnWidth), row.text!).toBeLessThanOrEqual(1);
        expect(Math.abs(row.colourToEdge), row.text!).toBeLessThanOrEqual(1);
      }
    });
  });
}
