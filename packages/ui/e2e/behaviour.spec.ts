import { expect, test } from '@playwright/test';
import { openScreen, openShowcase } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

test.describe('AC9 dialogs', () => {
  for (const label of ['close case dialog', 'hand over dialog', 'promise dialog', 'note dialog']) {
    test(`${label}: Escape closes, focus stays inside, focus returns`, async ({ page }) => {
      await openShowcase(page);
      const opener = page.getByRole('button', { name: `Open ${label}` });
      await opener.click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      for (let i = 0; i < 8; i++) {
        await page.keyboard.press('Tab');
        expect(
          await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]')),
        ).toBe(true);
      }
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(opener).toBeFocused();
    });
  }
});

test.describe('AC10 CaseRow link and Take', () => {
  test('Take does not navigate, the rest of the row does', async ({ page }) => {
    await openScreen(page, 'worklist');
    await page.getByRole('button', { name: 'Take' }).click();
    await expect(page.getByTestId('take-count')).toHaveText('1'); // onTake called once
    expect(new URL(page.url()).hash).toBe('#/screen/worklist');
    // The stretched link covers the whole row, so click by position like a person would.
    const cell = await page.getByRole('cell', { name: 'Missed call' }).first().boundingBox();
    await page.mouse.click(cell!.x + cell!.width / 2, cell!.y + cell!.height / 2);
    await expect(page.locator('[data-screen="timeline"]')).toBeVisible();
  });
});

test.describe('AC11 keyboard focus', () => {
  for (const target of ['worklist', 'timeline', 'control']) {
    test(`every tab stop on ${target} shows the ring`, async ({ page }) => {
      await openScreen(page, target);
      const seen = new Set<string>();
      for (let i = 0; i < 40; i++) {
        await page.keyboard.press('Tab');
        // Buttons transition their colours, so let the outline settle first.
        await page.waitForTimeout(250);
        const info = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return null;
          const cs = getComputedStyle(el);
          return {
            id: `${el.tagName}:${[...document.querySelectorAll('*')].indexOf(el)}:${el.textContent?.trim().slice(0, 20) ?? ''}`,
            shadow: cs.boxShadow,
            outlineStyle: cs.outlineStyle,
            outlineColor: cs.outlineColor,
          };
        });
        if (!info || seen.has(info.id)) break;
        seen.add(info.id);
        // focus-ring #0a4fb3 or focus-ring-inverse #9cc9ff
        expect(info.shadow, info.id).toMatch(/rgb\(10, 79, 179\)|rgb\(156, 201, 255\)/);
        expect(info.outlineStyle, info.id).toBe('solid');
        expect(info.outlineColor, info.id).toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
      }
      expect(seen.size).toBeGreaterThan(2);
    });
  }
});

test.describe('AC13 reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('dialog and toast do not animate', async ({ page }) => {
    await openShowcase(page);
    await page.getByRole('button', { name: 'Open note dialog' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const dur = await dialog.evaluate((el) => {
      const cs = getComputedStyle(el);
      return [cs.animationDuration, cs.transitionDuration];
    });
    for (const d of dur.join(',').split(','))
      expect(parseFloat(d) * (d.trim().endsWith('ms') ? 1 : 1000)).toBeLessThanOrEqual(0.01);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Success' }).click();
    const toast = page.locator('[data-sonner-toast]').first();
    await expect(toast).toBeVisible();
    const tdur = await toast.evaluate((el) => getComputedStyle(el).transitionDuration);
    for (const d of tdur.split(','))
      expect(parseFloat(d) * (d.trim().endsWith('ms') ? 1 : 1000)).toBeLessThanOrEqual(0.01);
  });
});

test.describe('AC18 fonts', () => {
  test('latin-ext face loads and every font request is same-origin', async ({ page }) => {
    const origins = new Set<string>();
    page.on('request', (r) => {
      if (r.resourceType() === 'font') origins.add(new URL(r.url()).origin);
    });
    await openShowcase(page);
    await page.waitForFunction(() => [...document.fonts].some((f) => f.status === 'loaded'));
    const faces = await page.evaluate(() =>
      [...document.fonts]
        .filter((f) => f.status === 'loaded')
        .map((f) => ({ family: f.family, range: f.unicodeRange })),
    );
    for (const family of ['Atkinson Hyperlegible Next Variable', 'Bricolage Grotesque Variable']) {
      const mine = faces.filter((f) => f.family.replace(/"/g, '') === family);
      expect(mine.length, family).toBeGreaterThan(0);
    }
    const atkinsonExt = faces.filter(
      (f) => f.family.includes('Atkinson') && /U\+100-/i.test(f.range),
    );
    expect(atkinsonExt.length).toBeGreaterThan(0);
    expect(origins.size).toBeGreaterThan(0);
    expect([...origins]).toEqual([new URL(page.url()).origin]);
  });
});
