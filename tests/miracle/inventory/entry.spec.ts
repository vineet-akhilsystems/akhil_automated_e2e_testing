import { test, expect } from '@playwright/test';
import { enter, entries, forgetEntries } from './entry';

test.beforeEach(() => forgetEntries());

test('a value the page wipes once is typed again and remembered as retyped', async ({ page }) => {
  await page.setContent(`<input id="x_txtQty"><script>let once = true; const b = document.querySelector('input');
    b.addEventListener('input', () => { if (once) { once = false; setTimeout(() => b.value = '', 200); } });</script>`);
  await enter(page.locator('#x_txtQty'), '10');
  await expect(page.locator('#x_txtQty')).toHaveValue('10');
  expect(entries()).toEqual([{ field: 'txtQty', typed: '10', held: '10', retyped: true }]);
});

test('a value the field changes is an error, unless the case is testing exactly that', async ({ page }) => {
  await page.setContent(`<input id="x_txtQty" oninput="this.value = this.value.replace('-', '')">`);
  await expect(enter(page.locator('#x_txtQty'), '-5')).rejects.toThrow('txtQty did not keep "-5"; it holds "5"');
  expect(await enter(page.locator('#x_txtQty'), '-5', { mayChange: true })).toBe('5');
});

test('a number the field only reformats counts as kept', async ({ page }) => {
  await page.setContent(`<input id="x_txtRate" oninput="if (this.value === '100') this.value = '100.00'">`);
  expect(await enter(page.locator('#x_txtRate'), '100')).toBe('100.00');
});
