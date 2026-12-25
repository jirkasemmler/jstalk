import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { openShowcase } from './helpers';

const expectedIds = [
  'tokens--colour',
  'tokens--contrast',
  'tokens--wait-scale',
  'tokens--type',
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
  'caserow--states',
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
  'screens--empty',
  'screens--empty-action',
  'screen--worklist',
  'screen--timeline',
  'screen--timeline-none',
  'screen--customers',
  'screen--auth',
  'screen--control',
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
  const exported = [...index.matchAll(/export \{([^}]+)\} from '\.\/components/g)]
    .flatMap((m) => m[1]!.split(','))
    .map((n) =>
      n
        .trim()
        .split(/\s+as\s+/)[0]!
        .replace(/^type\s+/, ''),
    )
    .filter((n) => /^[A-Z]/.test(n) && !/Props$|^(SelectOption|IconName)$/.test(n));
  const missing = exported.filter((n) => !covered.has(n));
  expect(missing).toEqual([]);
});
