import assert from 'node:assert/strict';
import process from 'node:process';
import { createRequire } from 'node:module';
import { chromium, expect } from '@playwright/test';

const base = process.env.TEST_URL || 'http://127.0.0.1:4173';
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
  await expect(
    page.getByRole('heading', { name: 'Photographic evidence' }),
  ).toBeVisible();
  await audit('gallery');
  if (process.env.SCREENSHOT_PATH) {
    await page.screenshot({
      path: process.env.SCREENSHOT_PATH,
      fullPage: true,
    });
  }
  await page.getByRole('button', { name: 'Space', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('2 photographs');
  const trigger = page.getByRole('button', { name: /The lunar surface/i });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/category=Space.*photoId=moon/);
  await audit('lightbox');
  await page.keyboard.press('Tab');
  assert.equal(
    await dialog.evaluate((node) => node.contains(document.activeElement)),
    true,
  );
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(page).toHaveURL(/category=Space$/);
  await page.goForward();
  await expect(dialog).toBeVisible();
  await page.reload();
  await expect(dialog).toBeVisible();
  await page.getByRole('button', { name: 'Close photograph' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/category=Space$/);
  await page.getByRole('link', { name: 'Source notes' }).click();
  await audit('notes');
  await page.goto(base + '/?photoId=missing');
  await expect(
    page.getByRole('heading', { name: 'Photograph unavailable' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Close photograph' }).click();
  await page.setViewportSize({ width: 320, height: 720 });
  await audit('narrow gallery');
  assert.deepEqual(crashes, []);
  console.log('PASS browser flow');
} finally {
  await browser.close();
}
