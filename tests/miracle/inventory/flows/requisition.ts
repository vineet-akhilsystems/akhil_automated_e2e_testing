import { enter } from '../entry';
import { expect } from '@playwright/test';
import { P, openRequisition, menuLink, hoverMenu, expectLine, findInSearch, reopen, openScreen, settle } from '../inventory.page';
import type { Ctx, Step } from './types';

async function save({ page, c, done, defect }: Ctx) {
  const search = page.locator(`${P}cboItem_Input`);
  await search.click();
  await search.pressSequentially(c.input.item, { delay: 120 });
  await page.locator(`${P}cboItem_DropDown li`).filter({ has: page.locator('td', { hasText: new RegExp(`^\\s*${c.input.item}\\s*$`, 'i') }) }).first().click();
  // Choosing the item posts back and redraws the fields, so anything typed before that finishes is lost.
  await settle(page);
  await enter(page.locator(`${P}txtQty`), c.input.quantity);
  await enter(page.locator(`${P}txtRemark`), c.input.remarks ?? '');
  await settle(page);
  await expect(page.locator(`${P}txtQty`)).toHaveValue(c.input.quantity);
  await done('Entered item, quantity and remarks');
  await page.locator(`${P}btnAddItem`).click();
  await expectLine(page, c.input.item, c.input.quantity, defect);
  await done('Item added to the list');

  await page.locator(`${P}btnSaveData`).click({ timeout: 90_000 }); // the save can take over 20s
  const saved = page.getByText(/Record saved with PO Indent No:/i);
  const failed = page.getByText(/^\s*Error:/);
  await expect(saved.or(failed).first()).toBeVisible({ timeout: 60_000 });
  if (await failed.count()) throw new Error(`Save failed with: ${(await failed.first().innerText()).trim()}`);
  const indentNo = (await saved.innerText()).split(':').pop()!.trim();
  expect(indentNo, 'Save shows an indent number').toBeTruthy();
  await done(`Saved as ${indentNo}`);

  await reopen(page, indentNo);
  await expectLine(page, c.input.item, c.input.quantity, defect);
  await done('Reopened the saved requisition and checked item and quantity');
  return { indentNo, actual: `Saved ${indentNo}, reopened it with the same item and quantity` };
}

async function post({ page, c, target, done, defect }: Ctx) {
  await reopen(page, target);
  await expectLine(page, c.input.item, c.input.quantity, defect);
  await done(`Opened ${target}`);
  await page.locator(`${P}btnPost`).click();
  await expect(page.getByText(/Indent Posted Succeeded/i)).toBeVisible({ timeout: 60_000 });
  await done('Posted');
  await openRequisition(page);
  await reopen(page, target);
  await expect(page.locator(`${P}btnPost`), 'A posted requisition cannot be posted again').toBeHidden();
  await done('Reopened: Post is no longer offered');
  return { indentNo: target, actual: `${target} posted; Post is no longer offered` };
}

async function approve({ page, c, target, done }: Ctx) {
  await page.getByRole('link', { name: 'PO Indent Status' }).click();
  await enter(page.locator(`${P}txtPOIndentNo`), target);
  await page.locator(`${P}btnSearchByPOIndentNo`).click();
  await page.waitForLoadState('networkidle');
  const notFound = await page.getByText('PO Indent not found...').isVisible();
  const note = notFound ? `Typing ${target} and pressing Filter said "PO Indent not found..."` : 'Filter loaded the typed number';
  await done(note);
  // The manual's route: pick the requisition from the Search window.
  const items = page.locator(`${P}gvItem`);
  await page.locator(`${P}btnSearchPOIndent`).click();
  await expect(async () => {
    const list = page.frames().find(f => /poindentlist/i.test(f.url()));
    await list!.locator('tr').filter({ has: list!.getByText(target, { exact: true }) }).last().getByText('Select', { exact: true }).click({ timeout: 3000 });
  }, `${target} can be selected in the approval Search window`).toPass({ timeout: 60_000 });
  await expect(items).toContainText(c.input.item, { timeout: 60_000 });
  const row = items.locator('tr', { has: page.locator('[id$="_chkApprove"]') });
  await expect(row).toHaveCount(1);
  await row.locator('[id$="_chkApprove"]').check();
  await expect(row.locator('[id$="_txtQtyApproved"]'), 'Approval offers the requested quantity').toHaveValue(new RegExp(`^\\s*${c.input.quantity}(\\.0+)?\\s*$`));
  await enter(row.locator('[id$="_txtQtyApproved"]'), c.input.quantity);
  await done(`Loaded ${target} for approval`);
  await page.locator(`${P}btnApprove`).click();
  await page.waitForLoadState('networkidle');
  await expect(page.getByText('Indent not posted yet')).toBeHidden();
  await done('Pressed Approve');
  await openRequisition(page);
  // The status page clears its own success message, so the Search list is the proof.
  const listed = await findInSearch(page, target);
  await expect(listed).not.toContainText(/Un-?Approved/i);
  await expect(listed).toContainText(/Approved/i);
  await done('Search shows the requisition as Approved');
  return { indentNo: target, actual: `${target} shows as Approved in Search. Observation: ${note}` };
}

async function menu({ page, done }: Ctx) {
  // What a user does: pick PO Requisition from the top menu and get the screen.
  const link = menuLink(page, 'PO Requisition');
  await link.waitFor({ state: 'attached', timeout: 60_000 });
  await hoverMenu(page, 'Requisition And Approval', link);
  await link.click({ timeout: 90_000 });
  await page.waitForLoadState('networkidle');
  await done('Clicked PO Requisition in the menu');
  await expect(page.locator(`${P}btnSaveData`), 'The menu item opens the PO Requisition screen').toBeVisible({ timeout: 45_000 });
  return { indentNo: '', actual: 'The menu item opened the screen' };
}

async function saveNewScreen(ctx: Ctx) {
  await openScreen(ctx.page, 'Requisition And Approval', 'POIndentV26.aspx');
  await ctx.done('Opened the Version 26 PO Requisition screen');
  return save(ctx);
}

export const requisitionSteps: Record<string, Step> = {
  menu: { expected: 'Choosing PO Requisition in the menu opens that screen', run: menu },
  saveNewScreen: { expected: 'The Version 26 screen shows the quantity and saves the requisition', run: saveNewScreen },
  save: { expected: 'Requisition is saved with a number and reopens with the same item and quantity', run: save },
  post: { expected: 'Requisition is posted', run: post },
  approve: { expected: 'Posted requisition becomes Approved', run: approve },
};
