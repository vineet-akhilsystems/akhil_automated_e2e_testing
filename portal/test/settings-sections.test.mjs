import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium, expect } from '@playwright/test';
import { createPortal } from '../server.mjs';

test('Settings is split into sections, each showing only its own controls', { timeout: 90_000 }, async t => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'settings-sections-'));
  const portal = createPortal({ dataDir: directory, token: '' });
  await new Promise(resolve => portal.server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ headless: true });
  t.after(async () => { await browser.close(); await portal.close(); fs.rmSync(directory, { recursive: true, force: true }); });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const base = `http://127.0.0.1:${portal.server.address().port}`;
  await page.goto(base);
  await page.getByRole('button', { name: 'Open Augastam' }).click({ timeout: 5000 }).catch(() => {});
  await page.getByRole('link', { name: 'Settings', exact: true }).click();

  const sections = page.getByRole('navigation', { name: 'Settings sections' });
  await expect(sections.getByRole('link')).toHaveText([/Get started/, 'Logins', 'Running tests', 'AI', 'Integrations', 'Schedules']);
  const only = async (name, visible, hidden) => {
    await sections.getByRole('link', { name }).click();
    await expect(sections.getByRole('link', { name })).toHaveAttribute('aria-current', 'page');
    for (const heading of visible) await expect(page.getByRole('heading', { name: heading })).toBeVisible();
    for (const heading of hidden) await expect(page.getByRole('heading', { name: heading })).toHaveCount(0);
  };
  await only('Logins', ['Demo'], ['Run alerts', 'AI usage and quality']);
  await only('Running tests', ['Watch automation live'], ['Demo', 'Run alerts']);
  await only('AI', ['AI usage and quality'], ['Demo', 'Watch automation live']);
  await only('Integrations', ['Run alerts', 'Defect tickets'], ['Scheduled runs', 'Demo']);
  await only('Schedules', ['Scheduled runs'], ['Run alerts']);
  await only(/Get started/, ['Set up in four steps'], ['Demo']);
  await expect(page.locator('.setup-steps li')).toHaveCount(4);
  await expect(page.locator('.setup-steps li.done')).toContainText(['Add a login profile']);

  await page.goto(`${base}/#/settings/nonsense`);
  await expect(page.getByRole('heading', { name: 'Demo' })).toBeVisible();
  assert.deepEqual(errors, []);
});
