import { expect, test } from '@playwright/test';
import {
  OPERATORS,
  callButton,
  callResponse,
  chooseOperator,
  errorBody,
  expectOperatorsLoaded,
  fromField,
} from './helpers';

// Reviewer screenshots. Run with `SHOTS=1 npx playwright test screenshots`.
test.skip(!process.env.SHOTS, 'screenshots are written on demand');

for (const width of [1280, 1024]) {
  test(`screenshots at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 1024 ? 768 : 800 });
    await page.route('**/api/v1/operators', (route) =>
      route.fulfill({ json: { operators: OPERATORS } }),
    );
    await page.route('**/api/v1/calls', (route) =>
      route.fulfill({ status: 201, json: callResponse('answered', '+48601234567') }),
    );
    const dir = 'tests/e2e/2.3-control-center/screenshots';
    await page.goto('/');
    await expectOperatorsLoaded(page);
    // Loading the operators leaves focus on the select. A fresh page has none. The focus comes
    // back a moment after the list closes, so wait for it before removing it.
    const operator = page.getByRole('combobox', { name: 'Operator' });
    await expect(operator).toBeFocused();
    await operator.blur();
    await expect(operator).not.toBeFocused();
    await page.mouse.move(width - 10, 10);
    await page.screenshot({ fullPage: true, path: `${dir}/empty-${width}.png` });

    await callButton(page, 'Answered call').click();
    await page.mouse.move(width - 10, 10);
    await page.screenshot({ fullPage: true, path: `${dir}/errors-${width}.png` });

    await fromField(page).fill('+48601234567');
    await chooseOperator(page, 'Eva Nováková');
    await page.getByLabel('Duration (s)').fill('45');
    await page.getByLabel('Note').fill('Delivery date confirmed');
    await callButton(page, 'Answered call').click();
    await expect(page.getByText('Answered call from +48601234567 recorded.')).toBeVisible();
    await page.mouse.move(width - 10, 10);
    await page.waitForTimeout(800);
    await page.screenshot({ fullPage: true, path: `${dir}/recorded-${width}.png` });

    await page.unroute('**/api/v1/calls');
    await page.route('**/api/v1/calls', (route) =>
      route.fulfill({ status: 401, json: errorBody('unauthenticated', 'Bad key.') }),
    );
    await callButton(page, 'Missed call').click();
    await expect(page.getByRole('alert').first()).toBeVisible();
    await page.mouse.move(width - 10, 10);
    await page.waitForTimeout(300);
    await page.screenshot({ fullPage: true, path: `${dir}/api-key-${width}.png` });
  });
}
