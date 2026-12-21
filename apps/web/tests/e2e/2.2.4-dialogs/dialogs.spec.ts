import { TEXT_LIMITS } from '@jstalk/contract';
import type { Page } from '@playwright/test';
import { expect, signInAs, test } from '../support';
import {
  CASE_ID,
  CUSTOMER_ID,
  EVA,
  OPERATORS_PATH,
  TOMAS,
  apiError,
  caseOk,
  caseUrl,
  countGets,
  customerPromisesPath,
  customerResponse,
  customerSequence,
  emptyTimeline,
  holdPost,
  operators,
  ownedCase,
  postJson,
  recordPosts,
} from './helpers';
import { closedCase } from '../2.2.3-timeline/fixtures';

const open = (page: Page) => page.goto(`/customers/${CUSTOMER_ID}`);
const dialog = (page: Page) => page.getByRole('dialog');

test.describe('timeline dialogs', () => {
  let viewer: { id: string; name: string };
  test.beforeEach(async ({ page }) => {
    viewer = await signInAs(page, 'eva');
    await emptyTimeline(page);
  });
  const me = () => ({ id: viewer.id, name: EVA.name });

  test.describe('promise', () => {
    test('AC1 · promise on an open case goes to the case endpoint, trimmed', async ({ page }) => {
      const c = ownedCase(me());
      await customerSequence(page, [customerResponse({ openCase: c })]);
      await postJson(page, caseUrl(CASE_ID, 'promises'), caseOk(c), 201);
      const posts = recordPosts(page);
      const counts = countGets(page);
      await open(page);
      await page.getByRole('button', { name: 'Log a promise' }).click();
      await dialog(page).getByRole('textbox').fill('  call back with the price  ');
      await dialog(page).getByRole('button', { name: 'Save promise' }).click();
      await expect(dialog(page)).toBeHidden();
      await expect(page.getByText('Promise saved')).toBeVisible();
      expect(posts).toEqual([
        { path: caseUrl(CASE_ID, 'promises'), body: { text: 'call back with the price' } },
      ]);
      await expect.poll(() => counts.customer).toBe(2);
      await expect.poll(() => counts.timeline).toBe(2);
    });

    test('AC2 · promise with no open case opens one through the customer endpoint', async ({
      page,
    }) => {
      const created = ownedCase(me(), {
        latestPromise: {
          text: 'send the catalogue',
          operator: me(),
          createdAt: new Date().toISOString(),
        },
      });
      await customerSequence(page, [
        customerResponse({ openCase: null, canLogPromise: true }),
        customerResponse({ openCase: created }),
      ]);
      await postJson(page, customerPromisesPath, caseOk(created), 201);
      const posts = recordPosts(page);
      const counts = countGets(page);
      await open(page);
      await page.getByRole('button', { name: 'Log a promise' }).click();
      await expect(dialog(page).getByText(/Saving opens one, and you own it/)).toBeVisible();
      await dialog(page).getByRole('textbox').fill('send the catalogue');
      await dialog(page).getByRole('button', { name: 'Save promise' }).click();
      await expect(dialog(page)).toBeHidden();
      await expect(page.getByText('Promise saved')).toBeVisible();
      expect(posts.map((p) => p.path)).toEqual([customerPromisesPath]);
      await expect.poll(() => counts.customer).toBe(2);
      await expect.poll(() => counts.timeline).toBe(2);
      const box = page.getByRole('region', { name: 'Open case' });
      await expect(box.getByText('You', { exact: true })).toBeVisible();
      await expect(box.getByText('send the catalogue')).toBeVisible();
    });

    test('AC3 · promise limit and empty text', async ({ page }) => {
      await customerSequence(page, [customerResponse({ openCase: ownedCase(me()) })]);
      await open(page);
      await page.getByRole('button', { name: 'Log a promise' }).click();
      const save = dialog(page).getByRole('button', { name: 'Save promise' });
      const text = dialog(page).getByRole('textbox');
      await expect(save).toBeDisabled();
      await text.fill('   ');
      await expect(save).toBeDisabled();
      await text.fill('x'.repeat(TEXT_LIMITS.promise + 50));
      await expect(text).toHaveValue('x'.repeat(TEXT_LIMITS.promise));
      await expect(save).toBeEnabled();
    });

    test('AC4 · a case opened meanwhile: the dialog stays, the next save goes to that case', async ({
      page,
    }) => {
      const meanwhile = ownedCase(TOMAS, { id: 'case_new' });
      await customerSequence(page, [
        customerResponse({ openCase: null, canLogPromise: true }),
        customerResponse({ openCase: meanwhile }),
      ]);
      await postJson(
        page,
        customerPromisesPath,
        apiError('case_already_open', 'This customer already has an open case.', {
          caseId: 'case_new',
        }),
        409,
      );
      await postJson(page, caseUrl('case_new', 'promises'), caseOk(meanwhile), 201);
      const posts = recordPosts(page);
      const counts = countGets(page);
      await open(page);
      await page.getByRole('button', { name: 'Log a promise' }).click();
      await expect(dialog(page).getByText(/Saving opens one/)).toBeVisible();
      await dialog(page).getByRole('textbox').fill('send the catalogue');
      await dialog(page).getByRole('button', { name: 'Save promise' }).click();
      await expect(dialog(page).getByText('This customer already has an open case.')).toBeVisible();
      await expect.poll(() => counts.customer).toBe(2);
      await expect(dialog(page).getByText(/Saving opens one/)).toBeHidden();
      await expect(dialog(page).getByRole('textbox')).toHaveValue('send the catalogue');

      await dialog(page).getByRole('button', { name: 'Save promise' }).click();
      await expect(dialog(page)).toBeHidden();
      expect(posts.map((p) => p.path)).toEqual([
        customerPromisesPath,
        caseUrl('case_new', 'promises'),
      ]);
      expect(posts[1]?.body).toEqual({ text: 'send the catalogue' });
    });
  });

  test.describe('note', () => {
    test('AC5 · add a note', async ({ page }) => {
      const c = ownedCase(me());
      await customerSequence(page, [customerResponse({ openCase: c })]);
      await postJson(page, caseUrl(CASE_ID, 'notes'), caseOk(c), 201);
      const posts = recordPosts(page);
      const counts = countGets(page);
      await open(page);
      await page.getByRole('button', { name: 'Add note' }).click();
      const text = dialog(page).getByRole('textbox');
      await text.fill('x'.repeat(TEXT_LIMITS.note + 50));
      await expect(text).toHaveValue('x'.repeat(TEXT_LIMITS.note));
      await text.fill('  prefers email  ');
      await dialog(page).getByRole('button', { name: 'Save note' }).click();
      await expect(dialog(page)).toBeHidden();
      await expect(page.getByText('Note added')).toBeVisible();
      expect(posts).toEqual([{ path: caseUrl(CASE_ID, 'notes'), body: { text: 'prefers email' } }]);
      await expect.poll(() => counts.customer).toBe(2);
      await expect.poll(() => counts.timeline).toBe(2);
    });

    test('AC6 · a note on a case closed meanwhile keeps the captured case', async ({ page }) => {
      await customerSequence(page, [
        customerResponse({ openCase: ownedCase(me(), { id: 'case_a' }) }),
        customerResponse({
          openCase: null,
          lastClosedCase: closedCase({ id: 'case_a' }),
          canReopen: true,
        }),
      ]);
      await postJson(
        page,
        caseUrl('case_a', 'notes'),
        apiError('case_closed', 'The case is closed.'),
        409,
      );
      const posts = recordPosts(page);
      const counts = countGets(page);
      await open(page);
      await page.getByRole('button', { name: 'Add note' }).click();
      await dialog(page).getByRole('textbox').fill('late note');
      await dialog(page).getByRole('button', { name: 'Save note' }).click();
      await expect(dialog(page).getByText('The case is closed.')).toBeVisible();
      await expect(dialog(page).getByRole('textbox')).toHaveValue('late note');
      await expect.poll(() => counts.customer).toBe(2);
      await expect.poll(() => counts.timeline).toBe(2);
      // The case box behind the dialog (aria-hidden while the dialog is open).
      await expect(page.getByLabel('No open case', { exact: true })).toBeAttached();

      await dialog(page).getByRole('button', { name: 'Save note' }).click();
      await expect.poll(() => posts.length).toBe(2);
      expect(posts.map((p) => p.path)).toEqual([
        caseUrl('case_a', 'notes'),
        caseUrl('case_a', 'notes'),
      ]);
    });
  });

  test.describe('hand over', () => {
    test('AC7 · hand over to a colleague', async ({ page }) => {
      const c = ownedCase(me());
      await customerSequence(page, [customerResponse({ openCase: c })]);
      await operators(page, [me(), TOMAS]);
      await postJson(page, caseUrl(CASE_ID, 'handover'), caseOk({ ...c, owner: TOMAS }), 200);
      const posts = recordPosts(page);
      const gets: string[] = [];
      page.on('request', (r) => {
        if (new URL(r.url()).pathname === OPERATORS_PATH) gets.push(r.method());
      });
      await open(page);
      await page.getByRole('button', { name: 'Hand over' }).click();
      await expect(dialog(page)).toBeVisible();
      expect(gets).toEqual(['GET']);
      await dialog(page).getByRole('combobox').click();
      await expect(page.getByRole('option', { name: /Eva Nováková/ })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
      await expect(page.getByRole('option', { name: 'Tomáš Svoboda' })).not.toHaveAttribute(
        'aria-disabled',
        'true',
      );
      await page.getByRole('option', { name: 'Tomáš Svoboda' }).click();
      await dialog(page).getByRole('button', { name: 'Hand over' }).click();
      await expect(page).toHaveURL(/\/$/);
      await expect(page.getByText('Handed over to Tomáš Svoboda')).toBeVisible();
      expect(posts).toEqual([
        { path: caseUrl(CASE_ID, 'handover'), body: { operatorId: TOMAS.id } },
      ]);
    });

    test('AC8 · no one available', async ({ page }) => {
      await customerSequence(page, [customerResponse({ openCase: ownedCase(TOMAS) })]);
      await operators(page, [me(), TOMAS]);
      await open(page);
      await page.getByRole('button', { name: 'Hand over' }).click();
      await expect(dialog(page).getByText('There is no one to hand this case to.')).toBeVisible();
      await expect(dialog(page).getByRole('button', { name: 'Hand over' })).toBeDisabled();
    });

    test('AC9 · operators fail to load', async ({ page }) => {
      await customerSequence(page, [customerResponse({ openCase: ownedCase(me()) })]);
      await operators(page, [], 500);
      await open(page);
      await page.getByRole('button', { name: 'Hand over' }).click();
      await expect(page.getByText('Boom.')).toBeVisible();
      await expect(dialog(page)).toBeHidden();
    });

    test('AC10 · a rejected handover keeps the dialog and refetches', async ({ page }) => {
      await customerSequence(page, [customerResponse({ openCase: ownedCase(me()) })]);
      await operators(page, [me(), TOMAS]);
      await postJson(
        page,
        caseUrl(CASE_ID, 'handover'),
        apiError('already_owner', 'Tomáš Svoboda already owns this case.'),
        422,
      );
      const counts = countGets(page);
      await open(page);
      await page.getByRole('button', { name: 'Hand over' }).click();
      await dialog(page).getByRole('combobox').click();
      await page.getByRole('option', { name: 'Tomáš Svoboda' }).click();
      await dialog(page).getByRole('button', { name: 'Hand over' }).click();
      await expect(dialog(page).getByText('Tomáš Svoboda already owns this case.')).toBeVisible();
      await expect.poll(() => counts.customer).toBe(2);
      await expect.poll(() => counts.timeline).toBe(2);
      await expect(page).toHaveURL(new RegExp(`/customers/${CUSTOMER_ID}$`));
    });
  });

  test.describe('close', () => {
    test('AC11 · close without an outcome sends {}', async ({ page }) => {
      const c = ownedCase(me());
      await customerSequence(page, [customerResponse({ openCase: c })]);
      await postJson(page, caseUrl(CASE_ID, 'close'), caseOk(c), 200);
      const posts = recordPosts(page);
      await open(page);
      await page.getByRole('button', { name: 'Close case' }).click();
      await expect(dialog(page).getByText('Did the customer get their answer?')).toBeVisible();
      await dialog(page).getByRole('button', { name: 'Yes, close' }).click();
      await expect(page).toHaveURL(/\/$/);
      await expect(page.getByText('Case closed')).toBeVisible();
      expect(posts).toEqual([{ path: caseUrl(CASE_ID, 'close'), body: {} }]);
    });

    test('AC12 · close with an outcome', async ({ page }) => {
      const c = ownedCase(me());
      await customerSequence(page, [customerResponse({ openCase: c })]);
      await postJson(page, caseUrl(CASE_ID, 'close'), caseOk(c), 200);
      const posts = recordPosts(page);
      await open(page);
      await page.getByRole('button', { name: 'Close case' }).click();
      const text = dialog(page).getByRole('textbox');
      await text.fill('x'.repeat(TEXT_LIMITS.outcome + 50));
      await expect(text).toHaveValue('x'.repeat(TEXT_LIMITS.outcome));
      await text.fill('Sent the dimensions');
      await dialog(page).getByRole('button', { name: 'Yes, close' }).click();
      await expect(page).toHaveURL(/\/$/);
      expect(posts).toEqual([
        { path: caseUrl(CASE_ID, 'close'), body: { outcome: 'Sent the dimensions' } },
      ]);
    });

    test('AC13 · close on a case closed meanwhile stays on the timeline', async ({ page }) => {
      await customerSequence(page, [
        customerResponse({ openCase: ownedCase(me(), { id: 'case_a' }) }),
        customerResponse({
          openCase: null,
          lastClosedCase: closedCase({ id: 'case_a' }),
          canReopen: true,
        }),
      ]);
      await postJson(
        page,
        caseUrl('case_a', 'close'),
        apiError('case_closed', 'The case is closed.'),
        409,
      );
      const counts = countGets(page);
      await open(page);
      await page.getByRole('button', { name: 'Close case' }).click();
      await dialog(page).getByRole('textbox').fill('Done');
      await dialog(page).getByRole('button', { name: 'Yes, close' }).click();
      await expect(dialog(page).getByText('The case is closed.')).toBeVisible();
      await expect(dialog(page).getByRole('textbox')).toHaveValue('Done');
      await expect(page).toHaveURL(new RegExp(`/customers/${CUSTOMER_ID}$`));
      await expect.poll(() => counts.customer).toBe(2);
      await expect.poll(() => counts.timeline).toBe(2);
      await expect(page.getByLabel('No open case', { exact: true })).toBeAttached();
    });
  });

  test.describe('reopen', () => {
    const closedState = () =>
      customerResponse({
        openCase: null,
        lastClosedCase: closedCase({ id: 'case_old' }),
        canReopen: true,
      });

    test('AC14 · reopen succeeds with a loading button and a toast', async ({ page }) => {
      const reopened = ownedCase(EVA, { id: 'case_old' });
      await customerSequence(page, [closedState(), customerResponse({ openCase: reopened })]);
      const hold = await holdPost(page, caseUrl('case_old', 'reopen'), {
        status: 200,
        body: caseOk(reopened),
      });
      const posts = recordPosts(page);
      const counts = countGets(page);
      await open(page);
      const button = page.getByRole('button', { name: 'Reopen' });
      await button.click();
      await expect(button).toBeDisabled();
      await expect(button).toHaveAttribute('aria-busy', 'true');
      hold.release();
      await expect(page.getByText('Case reopened')).toBeVisible();
      await expect(dialog(page)).toBeHidden();
      expect(posts).toEqual([{ path: caseUrl('case_old', 'reopen'), body: null }]);
      await expect.poll(() => counts.customer).toBe(2);
      await expect.poll(() => counts.timeline).toBe(2);
    });

    test('AC15 · reopen fails with the API message', async ({ page }) => {
      await customerSequence(page, [closedState()]);
      await postJson(
        page,
        caseUrl('case_old', 'reopen'),
        apiError('other_case_open', 'The customer already has an open case.'),
        409,
      );
      const counts = countGets(page);
      await open(page);
      await page.getByRole('button', { name: 'Reopen' }).click();
      await expect(page.getByText('The customer already has an open case.')).toBeVisible();
      await expect.poll(() => counts.customer).toBe(2);
      await expect.poll(() => counts.timeline).toBe(2);
    });
  });

  test.describe('every dialog', () => {
    type Flow = {
      name: string;
      button: string;
      confirm: string;
      path: string;
      fill?: boolean;
      pick?: boolean;
    };
    const flows: Flow[] = [
      {
        name: 'promise',
        button: 'Log a promise',
        confirm: 'Save promise',
        path: caseUrl(CASE_ID, 'promises'),
        fill: true,
      },
      {
        name: 'note',
        button: 'Add note',
        confirm: 'Save note',
        path: caseUrl(CASE_ID, 'notes'),
        fill: true,
      },
      {
        name: 'close',
        button: 'Close case',
        confirm: 'Yes, close',
        path: caseUrl(CASE_ID, 'close'),
      },
      {
        name: 'handover',
        button: 'Hand over',
        confirm: 'Hand over',
        path: caseUrl(CASE_ID, 'handover'),
        pick: true,
      },
    ];

    async function setup(page: Page) {
      const c = ownedCase(me());
      await customerSequence(page, [customerResponse({ openCase: c })]);
      await operators(page, [me(), TOMAS]);
      return c;
    }
    async function prepare(page: Page, flow: Flow) {
      await open(page);
      await page.getByRole('button', { name: flow.button }).click();
      if (flow.fill) await dialog(page).getByRole('textbox').fill('some text');
      if (flow.pick) {
        await dialog(page).getByRole('combobox').click();
        await page.getByRole('option', { name: 'Tomáš Svoboda' }).click();
      }
    }

    for (const flow of flows) {
      test(`AC16 · no double submit · ${flow.name}`, async ({ page }) => {
        const c = await setup(page);
        const hold = await holdPost(page, flow.path, { status: 200, body: caseOk(c) });
        const posts = recordPosts(page);
        await prepare(page, flow);
        const confirm = dialog(page).getByRole('button', { name: flow.confirm });
        await confirm.click();
        await expect(confirm).toBeDisabled();
        await expect(dialog(page).getByRole('button', { name: 'Cancel' })).toBeDisabled();
        await confirm.click({ force: true });
        await page.keyboard.press('Enter');
        expect(posts).toHaveLength(1);
        hold.release();
        if (flow.name === 'close' || flow.name === 'handover') await expect(page).toHaveURL(/\/$/);
        else await expect(dialog(page)).toBeHidden();
        expect(posts).toHaveLength(1);
      });

      test(`AC17 · cancel and Escape close without a request · ${flow.name}`, async ({ page }) => {
        await setup(page);
        const posts = recordPosts(page);
        await prepare(page, flow);
        await dialog(page).getByRole('button', { name: 'Cancel' }).click();
        await expect(dialog(page)).toBeHidden();
        await page.getByRole('button', { name: flow.button }).click();
        await expect(dialog(page)).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(dialog(page)).toBeHidden();
        expect(posts).toEqual([]);
      });

      test(`AC18 · session lost · ${flow.name}`, async ({ page }) => {
        await setup(page);
        await postJson(page, flow.path, apiError('unauthenticated', 'Sign in.'), 401);
        await prepare(page, flow);
        await dialog(page).getByRole('button', { name: flow.confirm }).click();
        await expect(page).toHaveURL(/\/sign-in/);
      });
    }

    test('AC18 · session lost · reopen', async ({ page }) => {
      await customerSequence(page, [
        customerResponse({
          openCase: null,
          lastClosedCase: closedCase({ id: 'case_old' }),
          canReopen: true,
        }),
      ]);
      await postJson(
        page,
        caseUrl('case_old', 'reopen'),
        apiError('unauthenticated', 'Sign in.'),
        401,
      );
      await open(page);
      await page.getByRole('button', { name: 'Reopen' }).click();
      await expect(page).toHaveURL(/\/sign-in/);
    });

    for (const flow of flows.filter((f) => !f.pick)) {
      test(`AC19 · keyboard · ${flow.name}`, async ({ page }) => {
        const c = await setup(page);
        await postJson(page, flow.path, caseOk(c), flow.name === 'close' ? 200 : 201);
        const posts = recordPosts(page);
        await open(page);
        await expect(page.getByRole('button', { name: flow.button })).toBeVisible();
        await tabTo(page, flow.button);
        await page.keyboard.press('Enter');
        await expect(dialog(page)).toBeVisible();
        await expect(dialog(page).getByRole('textbox')).toBeFocused();
        if (flow.fill) await page.keyboard.type('typed by keyboard');
        await tabTo(page, flow.confirm);
        await page.keyboard.press('Enter');
        await expect.poll(() => posts.some((p) => p.path === flow.path)).toBe(true);
        // Close leaves for the work list; the others stay on the timeline.
        if (flow.name === 'close') await expect(page).toHaveURL(/\/$/);
        else await expect(dialog(page)).toBeHidden();
      });
    }

    test('AC19 · keyboard: hand over with the arrow keys', async ({ page }) => {
      const c = await setup(page);
      await postJson(page, caseUrl(CASE_ID, 'handover'), caseOk(c), 200);
      const posts = recordPosts(page);
      await open(page);
      await expect(page.getByRole('button', { name: 'Hand over' })).toBeVisible();
      await tabTo(page, 'Hand over');
      await page.keyboard.press('Enter');
      await expect(dialog(page)).toBeVisible();
      await tabTo(page, 'Choose a colleague', 'combobox');
      await page.keyboard.press('Enter');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(dialog(page).getByRole('combobox')).toContainText('Tomáš Svoboda');
      // Known gap in the Select of `@jstalk/ui` (reported in the pull request): after a keyboard
      // pick, focus is on the body, not the trigger. Shift+Tab then lands on the confirm button.
      await page.keyboard.press('Shift+Tab');
      await expect(dialog(page).getByRole('button', { name: 'Hand over' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect.poll(() => posts.length).toBe(1);
      expect(posts[0]?.body).toEqual({ operatorId: TOMAS.id });
    });
  });
});

/** Presses Tab until the focused element has `name` (as button, or `role`). */
async function tabTo(page: Page, name: string, role: 'button' | 'combobox' = 'button') {
  for (let i = 0; i < 40; i++) {
    const focused = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      return el
        ? `${el.getAttribute('role') ?? el.tagName.toLowerCase()}|${el.textContent ?? ''}`
        : '';
    });
    const [kind, text] = focused.split('|');
    const isRole = role === 'combobox' ? kind === 'combobox' : kind === 'button';
    if (isRole && text?.trim().includes(name)) return;
    await page.keyboard.press('Tab');
  }
  throw new Error(`Tab did not reach "${name}".`);
}
