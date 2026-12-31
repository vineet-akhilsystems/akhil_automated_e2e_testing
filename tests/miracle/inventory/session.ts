// One sign-in for the whole run. Each case starts from the Inventory home page in the browser already signed in.
import fs from 'node:fs';
import path from 'node:path';
import { chromium, test as base, type Page, type TestInfo } from '@playwright/test';
import { signIn, openInventory, chooseStore, menuLink, STORE } from './inventory.page';

export const test = base.extend<{}, { shared: Page | null }>({
  shared: [async ({}, use) => {
    const url = process.env.SHARED_BROWSER_URL;
    if (!url) return use(null);
    const browser = await chromium.connectOverCDP(url, { slowMo: Number(process.env.SLOWMO ?? 0) });
    const context = browser.contexts()[0];
    const page = context.pages()[0] ?? await context.newPage();
    await page.setViewportSize({ width: 1600, height: 900 });
    page.setDefaultTimeout(20_000);
    page.setDefaultNavigationTimeout(60_000);
    await use(page);
  }, { scope: 'worker' }],
  page: async ({ shared, browser }, use) => {
    if (shared) { shared.removeAllListeners('dialog'); return use(shared); }
    const own = await browser.newPage({ viewport: { width: 1600, height: 900 } });
    await use(own);
    await own.close();
  },
});

/** Puts the page on the Inventory home page, signing in only if there is no live session. Says which it did. */
export async function goHome(page: Page, info: TestInfo): Promise<string> {
  const file = path.join(info.project.outputDir, 'inventory-home.txt');
  if (fs.existsSync(file) && page.url() !== 'about:blank') {
    try {
      const home = fs.readFileSync(file, 'utf8');
      await Promise.all([
        page.waitForEvent('load', { timeout: 60_000 }),
        page.evaluate(to => { setTimeout(() => { window.location.href = to; }, 0); }, home),
      ]);
      await menuLink(page, 'PO Requisition').waitFor({ state: 'attached', timeout: 30_000 });
      return '';
    } catch { /* the session is gone, so sign in again */ }
  }
  await signIn(page);
  await openInventory(page);
  await chooseStore(page);
  await menuLink(page, 'PO Requisition').waitFor({ state: 'attached', timeout: 60_000 });
  fs.mkdirSync(info.project.outputDir, { recursive: true });
  fs.writeFileSync(file, page.url());
  return `Signed in and chose ${STORE}`;
}
