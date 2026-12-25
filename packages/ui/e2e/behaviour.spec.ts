import { expect, test, type Page } from '@playwright/test';
import { openShowcase } from './helpers';
import { longVoicemail, maxVoicemail, unbrokenText, unbrokenUrl } from '../showcase/fixtures';

test.use({ viewport: { width: 1280, height: 800 } });

/** The case rows in a page 1024 wide: Take, a 1000-character voicemail message and a promise. */
const narrowRows = (page: Page) => page.locator('#caserow--widths [data-page-width="1024"]');
const hashOf = (page: Page) => new URL(page.url()).hash;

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

test.describe('HandoverDialog select', () => {
  test('keyboard pick keeps focus on the trigger and the open list leaves the footer reachable', async ({
    page,
  }) => {
    await openShowcase(page);
    await page.getByRole('button', { name: 'Open hand over dialog' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Tab'); // the close button first, then the select
    const trigger = dialog.getByRole('combobox');
    if (!(await trigger.evaluate((el) => el === document.activeElement)))
      await page.keyboard.press('Tab');
    await expect(trigger).toBeFocused();
    await page.keyboard.press('Enter');
    const list = page.getByRole('listbox');
    await expect(list).toBeVisible();

    // The open list must not cover Cancel or Hand over.
    const listBox = (await list.boundingBox())!;
    for (const name of ['Cancel', 'Hand over']) {
      // The rest of the page is aria-hidden while the list is open, so find the buttons by text.
      const b = (await page.locator(`[role="dialog"] button:text-is("${name}")`).boundingBox())!;
      expect(listBox.y + listBox.height, name).toBeLessThanOrEqual(b.y);
    }

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(list).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveText('Marta Horáková');
    // Tab stays inside the dialog and reaches the footer.
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: 'Hand over' })).toBeFocused();
  });
});

test.describe('Select with a long list', () => {
  test.use({ viewport: { width: 1280, height: 720 } });
  test('the list stays inside the window and the last option can be reached', async ({ page }) => {
    await openShowcase(page);
    const trigger = page.getByLabel('Operator (40 to choose from)');
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    const list = page.getByRole('listbox');
    await expect(list).toBeVisible();
    const box = (await list.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(720);
    await page.keyboard.press('End');
    const last = page.getByRole('option', { name: 'Operator 40' });
    await expect(last).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(trigger).toHaveText('Operator 40');
  });
});

test.describe('AC10 CaseRow link and Take', () => {
  test('Take does not navigate, the rest of the row does', async ({ page }) => {
    await openShowcase(page);
    const rows = narrowRows(page);
    await rows.getByRole('button', { name: 'Take' }).click();
    await expect(page.getByText('Take was clicked.')).toHaveCount(1); // onTake called once
    expect(hashOf(page)).toBe('');
    // The stretched link covers the whole row, so click by position like a person would.
    const cell = await rows.getByRole('cell', { name: 'Missed call' }).boundingBox();
    await page.mouse.click(cell!.x + cell!.width / 2, cell!.y + cell!.height / 2);
    await expect.poll(() => hashOf(page)).toBe('#caserow--states');
  });
});

test.describe('AC8 (4.5) shortened row text', () => {
  test('hovering opens the tooltip with the full text, clicking opens the customer', async ({
    page,
  }) => {
    await openShowcase(page);
    const text = narrowRows(page).getByText(/^Voicemail: “/);
    expect(await text.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    const full = await text.textContent();

    // Real pointer moves: an element on top of the text would receive them instead.
    await text.hover();
    await expect(page.getByRole('tooltip')).toHaveText(full!);
    await text.click();
    await expect.poll(() => hashOf(page)).toBe('#caserow--states');
  });

  test('dragging over the text selects it and does not open the customer', async ({ page }) => {
    await openShowcase(page);
    const text = narrowRows(page).getByText(/^Voicemail: “/);
    const box = (await text.boundingBox())!;
    const y = box.y + box.height / 2;

    await page.mouse.move(box.x + 5, y);
    await page.mouse.down();
    await page.mouse.move(box.x + 150, y, { steps: 10 });
    await page.mouse.up();

    expect(await page.evaluate(() => window.getSelection()!.toString().length)).toBeGreaterThan(5);
    expect(hashOf(page)).toBe('');
    await text.click();
    await expect.poll(() => hashOf(page)).toBe('#caserow--states');
  });

  for (const height of [768, 800]) {
    for (const place of ['top', 'middle', 'bottom']) {
      test(`a 1000-character tooltip shows in full, row at the ${place} of 1024x${height}`, async ({
        page,
      }) => {
        expect(maxVoicemail.text).toHaveLength(1000);
        await page.setViewportSize({ width: 1024, height });
        await openShowcase(page);
        const text = narrowRows(page).getByText(/^Voicemail: “/);
        await text.evaluate((el, where) => {
          const { top, height: h } = el.getBoundingClientRect();
          const target = { top: 8, middle: (innerHeight - h) / 2, bottom: innerHeight - h - 8 };
          scrollBy(0, top - target[where as keyof typeof target]);
        }, place);

        await text.hover();

        const bubble = page.locator('.ui-popover');
        await expect(bubble).toContainText(maxVoicemail.text);
        // Polled, because the bubble is placed just after it appears.
        await expect(bubble).toBeInViewport({ ratio: 1 });
      });
    }
  }

  for (const reason of ['Missed call', /^Promised: /]) {
    test(`the tooltip opens on "${reason}" too`, async ({ page }) => {
      await openShowcase(page);
      await narrowRows(page).getByText(reason).first().hover();
      await expect(page.getByRole('tooltip')).toBeVisible();
    });
  }
});

test('the submitting call back dialog spins on the pressed button only', async ({ page }) => {
  await openShowcase(page);
  const busy = page.locator('#callbackdialog--states button[aria-busy="true"]');
  await expect(busy).toHaveText('Customer answered');
});

test('AC7 (4.5) the showcase has the long row and the voicemail with a message', async ({
  page,
}) => {
  await openShowcase(page);
  await expect(
    page.locator('#caserow--states').getByText(`Voicemail: “${longVoicemail.text}”`),
  ).toBeVisible();
  await expect(
    page.locator('#timelineitem--calls').getByText(`“${longVoicemail.text}”`),
  ).toBeVisible();
});

test.describe('AC11 keyboard focus', () => {
  for (const target of ['CaseRow', 'CaseBox', 'AppHeader', 'DemoPanel', 'Select', 'Field']) {
    test(`every tab stop on ${target} shows the ring`, async ({ page }) => {
      await openShowcase(page);
      const doc = page.locator(`#component-${target}`);
      await doc.getByRole('heading', { name: target, exact: true }).getByRole('link').focus();
      const seen = new Set<string>();
      for (let i = 0; i < 40; i++) {
        await page.keyboard.press('Tab');
        // Buttons transition their colours, so let the outline settle first.
        await page.waitForTimeout(250);
        const info = await doc.evaluate((root) => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || !root.contains(el)) return null;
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

test.describe('long unbroken text at 1024', () => {
  test.use({ viewport: { width: 1024, height: 768 } });

  test('timeline and case box show it in full and keep line breaks', async ({ page }) => {
    await openShowcase(page);
    const state = page.locator('#timelineitem--unbroken');
    const texts = state.locator('li span, section p').filter({ hasText: unbrokenUrl });
    // A voicemail, a call note, a note event, a promise and a closing outcome.
    await expect(texts).toHaveCount(5);
    for (const text of await texts.all()) {
      // The frames hide what overflows, so compare the drawn text with the frame itself.
      const measured = await text.evaluate((el) => {
        const frame = el.closest('li, section')!.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(el);
        return {
          cutOff: [...range.getClientRects()].filter((r) => r.right > frame.right + 0.5).length,
          shown: (el as HTMLElement).innerText,
        };
      });
      expect(measured.cutOff, measured.shown.slice(0, 40)).toBe(0);
      if (measured.shown.includes('See the photo:')) {
        expect(measured.shown).toContain(unbrokenText);
      }
    }
  });

  test('a dialog wraps it too', async ({ page }) => {
    await openShowcase(page);
    await page.getByRole('button', { name: 'Open promise dialog' }).click();
    const field = page.getByRole('dialog').getByRole('textbox');
    await field.fill(unbrokenText);
    await expect(field).toHaveValue(unbrokenText);
    expect(await field.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
});
