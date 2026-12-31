// Checks that every screen opens, that an empty Save is refused, and that bad quantities are refused.
// None of them presses Post, Cancel, Delete or Acknowledge.
import { enter, remember } from '../entry';
import { expect, type Page } from '@playwright/test';
import { P, menuLink, openScreen, settle } from '../inventory.page';
import type { Ctx, Step } from './types';

const CRASH = /Server Error in[^\n]*|Object reference not set[^\n]*|Runtime Error|Input string was not in a correct format[^\n]*|potentially dangerous[^\n]*|Index was (out of|outside)[^\n]*|Specified argument was out of[^\n]*/i;
const text = (page: Page) => page.locator('body').innerText();

/** Opens a screen by its menu item's session token, because the Version 26 menu itself shows a blank page. */
async function openByAddress(page: Page, label: string, path: string) {
  const link = menuLink(page, label);
  await link.waitFor({ state: 'attached', timeout: 60_000 });
  const to = new URL((await link.getAttribute('href'))!, page.url());
  to.pathname = path;
  to.search = to.search.replace('Mpg=', 'MPG=');
  await Promise.all([
    page.waitForEvent('load', { timeout: 90_000 }),
    page.evaluate(url => { setTimeout(() => { window.location.href = url; }, 0); }, to.href),
  ]);
  await page.waitForLoadState('networkidle').catch(() => {});
  expect(page.url().toLowerCase(), `${label} stays signed in`).not.toContain('login.aspx');
}

/** Fails if the screen is an error page or has nothing on it. */
async function healthy(page: Page, label: string) {
  await expect.poll(async () => (await text(page)).trim().length, { message: `${label} opens a blank page`, timeout: 45_000 }).toBeGreaterThan(200);
  const crash = CRASH.exec(await text(page))?.[0];
  expect(crash ?? '', `${label} shows an application error`).toBe('');
}

async function messages(page: Page) {
  const found = await page.locator('[id*="lblMessage" i], [id$="lblmsg" i], [id*="ValidationSummary" i]').allInnerTexts().catch(() => []);
  return found.map(t => t.trim()).filter(Boolean).join(' ');
}

const emptySaveRefused: Step = {
  expected: 'Save with nothing entered is refused with a message, without an application error',
  run: async ({ page, c, target, done }) => {
    const alerts: string[] = [];
    page.on('dialog', d => { if (!/are you sure|want to/i.test(d.message())) alerts.push(d.message()); });
    await openByAddress(page, c.input.screen, c.input.path);
    await healthy(page, c.input.screen);
    const button = page.locator(`[id$="_${c.input.button}"]`).first();
    await expect(button, `${c.input.screen} has a Save button`).toBeVisible({ timeout: 45_000 });
    await done(`Opened ${c.input.screen}`);
    await button.click({ timeout: 45_000 });
    await settle(page).catch(() => {});
    // Some screens ask for the password again before they check the form.
    await page.waitForTimeout(3000);
    const check = page.frames().find(f => /passwordchecker/i.test(f.url()));
    if (check) {
      await done('The screen asked for the password');
      await check.locator('[id$="txtPassword"]').fill(process.env.MIRACLE_TEST_PASS ?? '');
      await check.locator('[id$="btnSave"]').click();
      await settle(page).catch(() => {});
    }
    const said = async () => [await messages(page), ...alerts, CRASH.exec(await text(page))?.[0] ?? ''].join(' ').trim();
    await expect.poll(said, { message: `${c.input.screen}: Save with nothing entered showed no message at all`, timeout: 30_000 }).not.toBe('');
    const answer = (await said()).slice(0, 220);
    expect(CRASH.test(answer), `${c.input.screen} crashed on an empty Save: ${answer}`).toBe(false);
    expect(/saved (successfully|with)|succe(ss|eded)/i.test(answer), `${c.input.screen} accepted an empty Save: ${answer}`).toBe(false);
    return { indentNo: target, actual: `Refused with "${answer}"` };
  },
};

const lines = (page: Page, item: string) => page.locator(`[id^="${P.slice(1)}gvStore"] tr`, { hasText: item }).count();

async function enterLine(page: Page, item: string, quantity: string) {
  await openScreen(page, 'Requisition And Approval', 'POIndentV26.aspx');
  const input = page.locator(`${P}cboItem_Input`);
  if (item) {
    await input.click();
    await input.pressSequentially(item, { delay: 120 });
    await page.locator(`${P}cboItem_DropDown li`).filter({ hasText: new RegExp(item, 'i') }).first().click({ timeout: 45_000 });
    await settle(page);
    remember('Item', await input.inputValue());
  }
  // typed key by key, so the field's own key filter applies; these cases test what it keeps
  await enter(page.locator(`${P}txtQty`), quantity, { keys: true, mayChange: true });
}

const badQuantity = (expected: string): Step => ({
  expected,
  run: async ({ page, c, target, done }) => {
    await enterLine(page, c.input.item, c.input.quantity);
    const held = await page.locator(`${P}txtQty`).inputValue();
    await done(`Typed quantity "${c.input.quantity}"; the field holds "${held}"`);
    await page.locator(`${P}btnAddItem`).click(); await settle(page);
    const said = await messages(page);
    expect(await lines(page, c.input.item), `A line was added with quantity "${held}". The screen said "${said || 'nothing'}"`).toBe(0);
    expect(CRASH.test(await text(page)), 'No application error').toBe(false);
    return { indentNo: target, actual: `No line added. The screen said "${said || 'nothing'}"` };
  },
});

export const screenSteps: Record<string, Step> = {
  screenLoads: {
    expected: 'The screen opens with its content and no application error',
    run: async ({ page, c, target, done }: Ctx) => {
      await openByAddress(page, c.input.screen, c.input.path);
      await healthy(page, c.input.screen);
      await done(`Opened ${c.input.screen}`);
      return { indentNo: target, actual: `${c.input.screen} opened without an error` };
    },
  },
  emptySaveRefused,
  zeroQuantity: badQuantity('A quantity of zero cannot be added'),
  negativeQuantity: badQuantity('A negative quantity cannot be added'),
  textQuantity: badQuantity('Letters in the quantity cannot be added'),
  quantityWithoutItem: {
    expected: 'A quantity with no item says the item is not selected',
    run: async ({ page, c, target }) => {
      await enterLine(page, '', c.input.quantity);
      await page.locator(`${P}btnAddItem`).click(); await settle(page);
      await expect.poll(() => messages(page), { timeout: 30_000 }).toMatch(/Item not selected/i);
      return { indentNo: target, actual: `The screen said "${await messages(page)}"` };
    },
  },
  markupRemarks: {
    expected: 'Markup typed in Remarks does not crash the screen',
    run: async ({ page, c, target, done }) => {
      await openScreen(page, 'Requisition And Approval', 'POIndentV26.aspx');
      await enter(page.locator(`${P}txtRemark`), c.input.remarks); await settle(page);
      await done('Typed markup in Remarks');
      await page.locator(`${P}btnSaveData`).click(); await settle(page).catch(() => {});
      await expect.poll(async () => [await messages(page), CRASH.exec(await text(page))?.[0] ?? ''].join(' ').trim(), { timeout: 30_000 }).not.toBe('');
      const crash = CRASH.exec(await text(page))?.[0] ?? '';
      expect(crash, 'Saving with markup in Remarks must not show a server error').toBe('');
      return { indentNo: target, actual: `The screen said "${await messages(page)}"` };
    },
  },
};
