import assert from 'node:assert/strict';
import process from 'node:process';
import { createRequire } from 'node:module';
import { chromium, expect } from '@playwright/test';

const base = process.env.TEST_URL || 'http://127.0.0.1:3001';
const require = createRequire(import.meta.url);
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || undefined,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 820 },
  });
  const crashes = [];
  page.on('pageerror', (e) => crashes.push(e.message));
  async function audit(label) {
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    const violations = await page.evaluate(async () => {
      const { violations } = await window.axe.run(document, {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
        },
      });
      return violations.map((v) => ({
        id: v.id,
        targets: v.nodes.map((n) => n.target),
      }));
    });
    assert.deepEqual(violations, [], label);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      label + ' fits viewport',
    );
    console.log('PASS', label);
  }
  await page.goto(base);
  await audit('case index');
  await page.getByRole('link', { name: 'Open Himass dossier' }).click();
  await expect(
    page.getByRole('heading', { name: 'Himass', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('timer')).toHaveText(/\d+:\d{2}:\d{2}/);
  await audit('dossier');
  if (process.env.SCREENSHOT_PATH) {
    await page.screenshot({
      path: process.env.SCREENSHOT_PATH,
      fullPage: true,
    });
  }
  await page.getByRole('button', { name: 'File appeal' }).click();
  await expect(page.getByRole('textbox')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  await audit('form errors');
  await page.getByRole('combobox').selectOption('New evidence');
  await page
    .getByRole('textbox')
    .fill('A different camera angle shows the ordering of both events.');
  await expect(page.getByRole('textbox')).toHaveAttribute(
    'aria-invalid',
    'false',
  );
  await page.getByRole('button', { name: 'File appeal' }).click();
  await expect(
    page.getByRole('heading', { name: 'Appeal received' }),
  ).toBeVisible();
  const received = await page.locator('code').textContent();
  await page.reload();
  await expect(page.locator('code')).toHaveText(received);
  const headers = {
    'X-Session': await page.evaluate(() =>
      localStorage.getItem('lab04-2-session'),
    ),
  };
  const repeat = await page.request.post(
    base + '/api/dossiers/himass/appeals',
    {
      headers,
      data: {
        ground: 'New evidence',
        statement: 'The same appeal retried after a network interruption.',
      },
    },
  );
  assert.equal((await repeat.json()).id, received);
  await page.getByRole('link', { name: 'TanVuu', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'TanVuu', exact: true }),
  ).toBeVisible();
  await page.setViewportSize({ width: 375, height: 812 });
  await audit('narrow dossier');
  const clock = page.waitForResponse((r) => r.url().endsWith('/api/time'));
  await page.evaluate(() =>
    document.dispatchEvent(new Event('visibilitychange')),
  );
  await clock;
  const invalid = await page.request.post(
    base + '/api/dossiers/tanvuu/appeals',
    { headers, data: { ground: 'invalid', statement: 'short' } },
  );
  assert.equal(invalid.status(), 400);
  await page.goto(base + '/dossier/unknown');
  await expect(
    page.getByRole('heading', { name: 'Dossier unavailable' }),
  ).toBeVisible();
  assert.deepEqual(crashes, []);
  console.log('PASS browser flow');
} finally {
  await browser.close();
}
