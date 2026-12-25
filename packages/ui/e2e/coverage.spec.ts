import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { componentId, componentNames, mainComponents } from '../showcase/docs';
import { openShowcase } from './helpers';

const expectedIds = [
  'tokens--colour',
  'tokens--contrast',
  'tokens--wait-scale',
  'tokens--type',
  'tokens--spacing',
  'tokens--shape',
  'button--variants',
  'input--states',
  'textarea--states',
  'select--states',
  'select--long',
  'textlink--states',
  'table--states',
  'badge--variants',
  'toast--variants',
  'alert--variants',
  'skeleton--states',
  'chrome--parts',
  'appheader--navigation',
  'customertable--states',
  'waittime--levels',
  'ownerbadge--states',
  'calllogvsreality--states',
  'calllogvsreality--wide',
  'caserow--states',
  'caserow--widths',
  'caserow--waits',
  'casebox--open',
  'casebox--none',
  'timelineitem--calls',
  'timelineitem--events',
  'timelineitem--long',
  'timelineitem--unbroken',
  'timelinelist--states',
  'dialogs--open',
  'closecasedialog--states',
  'handoverdialog--states',
  'promisedialog--states',
  'notedialog--states',
  'callbackdialog--states',
];

test('AC19 every state and every exported component is in the showcase', async ({ page }) => {
  await openShowcase(page);
  const ids = await page
    .locator('[data-state]')
    .evaluateAll((els) => els.map((e) => e.getAttribute('data-state')));
  for (const id of expectedIds) expect(ids, id).toContain(id);

  const covered = new Set(
    (
      await page
        .locator('[data-components]')
        .evaluateAll((els) => els.map((e) => e.getAttribute('data-components') ?? ''))
    )
      .join(' ')
      .split(/\s+/)
      .filter(Boolean),
  );
  const index = readFileSync(resolve(process.cwd(), 'src/index.ts'), 'utf8');
  const exported = [...index.matchAll(/export \{([^}]+)\} from '\.\/(?:components|lib)/g)]
    .flatMap((m) => m[1]!.split(','))
    .map((n) =>
      n
        .trim()
        .split(/\s+as\s+/)[0]!
        .replace(/^type\s+/, ''),
    )
    .filter(
      (n) =>
        /^[A-Z]/.test(n) &&
        !/Props$|^(SelectOption|IconName|LinkComponent)$/.test(n) &&
        n !== n.toUpperCase(),
    );
  const missing = exported.filter((n) => !covered.has(n));
  expect(missing).toEqual([]);
});

test('every exported component has a description, a live example and a link in the navigation', async ({
  page,
}) => {
  await openShowcase(page);
  const nav = page.getByRole('navigation', { name: 'Showcase sections' });
  for (const name of mainComponents) {
    const doc = page.locator(`[data-component-doc="${name}"]`);
    await expect(doc.getByRole('heading', { name, exact: true }), name).toHaveCount(1);
    const examples = await doc
      .locator('[data-state]')
      .evaluateAll((els) => els.map((e) => e.getAttribute('data-components') ?? ''));
    expect(examples.join(' ').split(' '), name).toContain(name);
    await expect(nav.locator(`a[href="#${componentId(name)}"]`), name).toHaveCount(1);
  }
  for (const name of componentNames)
    await expect(page.locator(`#${componentId(name)}`), name).toHaveCount(1);
});

test('every link in the navigation has a target', async ({ page }) => {
  await openShowcase(page);
  const dead = await page
    .locator('nav[aria-label="Showcase sections"] a')
    .evaluateAll((links) =>
      links
        .map((a) => a.getAttribute('href')!)
        .filter((href) => !document.getElementById(href.slice(1))),
    );
  expect(dead).toEqual([]);
});

test('the page opens at the top, and a direct link opens at its component', async ({ page }) => {
  await openShowcase(page);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await page.goto('/#component-CaseBox');
  await page.reload();
  await page.waitForSelector('#domain');
  await expect
    .poll(async () => Math.round((await page.locator('#component-CaseBox').boundingBox())!.y))
    .toBeLessThanOrEqual(40);
  await expect(page.getByRole('heading', { name: 'CaseBox', exact: true })).toBeInViewport();
});

for (const width of [390, 768]) {
  test(`the page does not scroll sideways at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await openShowcase(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}
