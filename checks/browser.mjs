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
  const card = page.getByRole('article', { name: 'Profile card' });
  const status = page.getByRole('status');
  await expect(card).toContainText('Linh');
  await audit('deck');
  if (process.env.SCREENSHOT_PATH) {
    await page.screenshot({
      path: process.env.SCREENSHOT_PATH,
      fullPage: true,
    });
  }
  await card.focus();
  await page.keyboard.press('ArrowRight');
  await expect(status).toContainText('Score 10');
  const box = await card.boundingBox();
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 80, y);
  await page.mouse.up();
  await expect(status).toContainText('Score 5');
  await page.reload();
  await expect(card).toContainText('An');
  await card.focus();
  await page.keyboard.press('Backspace');
  await expect(card).toContainText('Minh');
  await page.keyboard.press('ArrowUp');
  await expect(status).toContainText('Score 5');
  await page.getByRole('button', { name: 'undo' }).click();
  await expect(card).toContainText('Minh');
  await page.setViewportSize({ width: 375, height: 812 });
  await audit('narrow deck');
  const touch = await page.context().newCDPSession(page);
  await touch.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await card.scrollIntoViewIfNeeded();
  const mobile = await card.boundingBox();
  const point = {
    x: Math.round(mobile.x + mobile.width / 2),
    y: Math.round(mobile.y + mobile.height / 2),
  };
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [point],
  });
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ ...point, y: point.y - 80 }],
  });
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  });
  await expect(card).toContainText('An');
  await page.getByRole('button', { name: 'undo' }).click();
  await expect(card).toContainText('Minh');
  await touch.detach();
  const headers = {
    'X-Session': await page.evaluate(() =>
      localStorage.getItem('lab04-1-session'),
    ),
  };
  const snapshot = await (
    await page.request.get(base + '/api/deck', { headers })
  ).json();
  const data = {
    action: 'like',
    profileId: 'minh',
    revision: snapshot.revision,
  };
  const writes = await Promise.all(
    [1, 2].map(() => page.request.post(base + '/api/swipe', { headers, data })),
  );
  assert.deepEqual(writes.map((r) => r.status()).sort(), [201, 409]);
  const after = await (
    await page.request.get(base + '/api/deck', { headers })
  ).json();
  assert.equal(after.history.length, 2);
  for (const name of ['An', 'Bao', 'Mai']) {
    await page.reload();
    await expect(card.getByRole('heading')).toHaveText(name);
    await page.getByRole('button', { name: 'like', exact: true }).click();
    await expect(card.getByRole('heading')).not.toHaveText(name);
  }
  await expect(card).toContainText('All caught up.');
  await page.getByRole('button', { name: 'undo' }).click();
  await expect(card).toContainText('Mai');
  assert.deepEqual(crashes, []);
  console.log('PASS browser flow');
} finally {
  await browser.close();
}
