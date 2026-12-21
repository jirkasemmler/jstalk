import { expect, test } from '@playwright/test';
import { OPERATORS, callButton, callResponse, expectOperatorsLoaded, fromField } from './helpers';

// Cross-origin to the Prism mock on 127.0.0.1:4010, taken from the runtime /config.js.
test('AC11 the production build reads /config.js and calls the configured API cross-origin', async ({
  page,
}) => {
  await page.route('**/config.js', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: 'window.__JSTALK_CONFIG__ = { apiBaseUrl: "http://127.0.0.1:4010", apiKey: "runtime-key" };',
    }),
  );
  const calls: { url: string; key: string | undefined }[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().endsWith('/api/v1/calls')) {
      void r.allHeaders().then((h) => calls.push({ url: r.url(), key: h['x-api-key'] }));
    }
  });
  await page.route('http://127.0.0.1:4010/api/v1/operators', (route) =>
    route.fulfill({
      json: { operators: OPERATORS },
      headers: { 'access-control-allow-origin': '*' },
    }),
  );
  await page.route('http://127.0.0.1:4010/api/v1/calls', (route) => {
    if (route.request().method() === 'OPTIONS') {
      return route.fulfill({
        status: 204,
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-headers': '*',
          'access-control-allow-methods': 'POST',
        },
      });
    }
    return route.fulfill({
      status: 201,
      json: callResponse('missed', '+48601234567'),
      headers: { 'access-control-allow-origin': '*' },
    });
  });

  await page.goto('/');
  await expectOperatorsLoaded(page);
  await fromField(page).fill('+48601234567');
  await callButton(page, 'Missed call').click();

  await expect(page.getByText('Missed call from +48601234567 recorded.')).toBeVisible();
  expect(calls).toEqual([{ url: 'http://127.0.0.1:4010/api/v1/calls', key: 'runtime-key' }]);
});
