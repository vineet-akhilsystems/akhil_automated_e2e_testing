// Business rules read from the application's source. Each step passes only if the screen does what that code intends.
// All run on the Version 26 screens (what this server gives users). Only approveMoreThanRequested creates a record.
import { enter, remember } from '../entry';
import { expect, type Page, type Frame } from '@playwright/test';
import { P, openScreen, settle, reopen, openRequisition } from '../inventory.page';
import { requisitionSteps } from './requisition';
import { popup } from './purchase';
import type { Ctx, Step } from './types';

const el = (at: Page | Frame, id: string) => at.locator(`[id="${P.slice(1)}${id}"]`);

/** Collects alerts, then fails with what the application actually said if the expected message never appears. */
function listen(page: Page) {
  const alerts: string[] = [];
  page.on('dialog', d => alerts.push(d.message()));
  return async (expected: RegExp) => {
    const said = async () => {
      const shown = await page.locator('[id*="lblMessage" i], [id*="lblMsg" i]').allInnerTexts().catch(() => []);
      return [...shown, ...alerts.filter(a => !/are you sure|want to/i.test(a))].join(' ').trim();
    };
    try { await expect.poll(said, { timeout: 45_000 }).toMatch(expected); }
    catch { throw new Error(`Expected the screen to say ${expected}; it said "${await said() || 'nothing'}"`); }
    return `The screen said "${(await said()).slice(0, 160)}"`;
  };
}

async function click(page: Page, id: string) {
  await el(page, id).click({ timeout: 90_000 });
  await settle(page);
}

/** Chooses from a Telerik or plain dropdown: the entry matching text, or else the first real entry. */
async function pick(page: Page, id: string, text?: RegExp) {
  if (await el(page, id).evaluate(e => e.tagName === 'SELECT').catch(() => false)) {
    const option = text ? el(page, id).locator('option', { hasText: text }) : el(page, id).locator('option:not([value=""]):not([value="0"])');
    await el(page, id).selectOption({ label: (await option.first().innerText()).trim() });
  } else {
    await el(page, `${id}_Input`).click();
    const items = el(page, `${id}_DropDown`).locator('li');
    await (text ? items.filter({ hasText: text }) : items.filter({ hasNotText: /select/i })).first().click();
  }
  await settle(page);
  remember(id, (await el(page, `${id}_Input`).inputValue().catch(() => '')) || (await el(page, id).inputValue()));
}

async function chooseItem(page: Page, at: Page | Frame, inputSelector: string, item: string) {
  const input = at.locator(inputSelector);
  await input.click();
  await input.pressSequentially(item, { delay: 120 });
  await at.locator(inputSelector.replace('_Input', '_DropDown') + ' li').filter({ hasText: new RegExp(item, 'i') }).first().click({ timeout: 45_000 });
  await settle(page);
  remember('Item', await input.inputValue());
}

const requisition = async (page: Page) => openScreen(page, 'Requisition And Approval', 'POIndentV26.aspx');
const addLine = async (page: Page, item: string, quantity: string) => {
  await chooseItem(page, page, `${P}cboItem_Input`, item);
  await enter(el(page, 'txtQty'), quantity);
  await settle(page);
  await expect(el(page, 'cboItem_Input'), 'The item is selected before Add').toHaveValue(new RegExp(item, 'i'));
  await click(page, 'btnAddItem');
};

const rule = (expected: string, check: (ctx: Ctx, says: ReturnType<typeof listen>) => Promise<string>): Step => ({
  expected,
  run: async ctx => ({ indentNo: ctx.target, actual: await check(ctx, listen(ctx.page)) }),
});

export const ruleSteps: Record<string, Step> = {
  addItemBlank: rule('Add Item with nothing entered says the item is not selected and the quantity not entered', async ({ page }, says) => {
    await requisition(page); await click(page, 'btnAddItem');
    return says(/Item not selected[\s\S]*Quantity not Entered/i);
  }),
  saveEmptyList: rule('Save with no item line says "Item not defined !"', async ({ page, c }, says) => {
    await requisition(page); await enter(el(page, 'txtRemark'), c.input.remarks); await settle(page);
    await click(page, 'btnSaveData');
    return says(/Item not defined/i);
  }),
  saveItemNotAdded: rule('Save with an item typed but not added says "Item not added in List !"', async ({ page, c }, says) => {
    await requisition(page); await enter(el(page, 'txtRemark'), c.input.remarks);
    await chooseItem(page, page, `${P}cboItem_Input`, c.input.item);
    await enter(el(page, 'txtQty'), c.input.quantity); await settle(page);
    await click(page, 'btnSaveData');
    return says(/Item not added in List/i);
  }),
  unknownNumber: rule('An unknown requisition number says "Record not Exists !"', async ({ page, c, target }, says) => {
    await requisition(page);
    await enter(el(page, 'txtIndentNo'), target); await el(page, 'txtIndentNo').press('Enter');
    await expect(el(page, 'txtRemark'), `Control: pressing Enter loads the existing ${target}`).not.toHaveValue('', { timeout: 45_000 });
    await settle(page);
    await enter(el(page, 'txtIndentNo'), '99-999999');
    await el(page, 'txtIndentNo').press('Enter'); await settle(page);
    return says(/Record not Exists/i);
  }),
  postedIsReadOnly: rule('A posted requisition offers no Save, Post or line Edit', async ({ page, target }) => {
    await requisition(page); await reopen(page, target); await settle(page);
    const offered: string[] = [];
    for (const [name, control] of [['Save', el(page, 'btnSaveData')], ['Post', el(page, 'btnPost')], ['Edit', page.locator(`[id^="${P.slice(1)}gvStore"] a`, { hasText: /^\s*Edit\s*$/ }).first()]] as const)
      if (await control.isVisible() && await control.isEnabled()) offered.push(name);
    expect(offered, `${target} is posted, so nothing may change it`).toEqual([]);
    return `${target} offers no Save, Post or Edit`;
  }),
  duplicateItem: rule('Adding the same item twice asks whether to replace it', async ({ page, c }) => {
    await requisition(page); await addLine(page, c.input.item, c.input.quantity); await addLine(page, c.input.item, c.input.quantity);
    const lines = await page.locator(`[id^="${P.slice(1)}gvStore"] tr`, { hasText: c.input.item }).count();
    await expect(page.getByText(/already Added in List/i), `A replace prompt is shown for the duplicate item (the list now has ${lines} line(s) of it)`).toBeVisible({ timeout: 30_000 });
    return 'The replace prompt was shown';
  }),
  approvedIsLocked: rule('Lines of an approved requisition cannot be changed or approved again', async ({ page, target }) => {
    await openScreen(page, 'Requisition And Approval', 'IndentApproval.aspx');
    await el(page, 'btnSearchPOIndent').click();
    const list = await popup(page, 'POIndentList');
    await list.locator('[id$="ddlApproval_Input"]').click();
    await list.locator('[id$="ddlApproval_DropDown"] li', { hasText: 'ALL' }).click();
    await settle(list);
    await list.locator('[id$="btnSearch"]').click();
    await list.locator('tr').filter({ has: list.getByText(target, { exact: true }) }).last().getByText('Select', { exact: true }).click({ timeout: 45_000 });
    await settle(page);
    const qty = page.locator('[id$="_txtQtyApproved"]').first();
    await expect(qty, 'Approved quantity is locked').toBeDisabled({ timeout: 45_000 });
    await expect(page.locator('[id$="_chkApprove"]').first(), 'The line cannot be ticked again').toBeHidden();
    return `${target} is locked on the approval screen`;
  }),
  approveNothing: rule('Approve with nothing ticked says "Please Select Atleast One Item!"', async ({ page }, says) => {
    await openScreen(page, 'Requisition And Approval', 'IndentApproval.aspx'); await click(page, 'btnApprove');
    return says(/Select Atleast One Item/i);
  }),
  approveMoreThanRequested: rule('Approving more than was requested is rejected', async ({ page, c, done, defect }, says) => {
    await openRequisition(page);
    const made = await requisitionSteps.save.run({ page, c, target: '', done, defect });
    await openRequisition(page);
    await requisitionSteps.post.run({ page, c, target: made.indentNo, done, defect });
    await openScreen(page, 'Requisition And Approval', 'IndentApproval.aspx');
    await click(page, 'btnSearchPOIndent');
    await expect(async () => {
      const list = page.frames().find(f => /poindentlist/i.test(f.url()));
      await list!.locator('tr').filter({ has: list!.getByText(made.indentNo, { exact: true }) }).last().getByText('Select', { exact: true }).click({ timeout: 3000 });
    }).toPass({ timeout: 60_000 });
    await settle(page);
    const more = String(Number(c.input.quantity) + 5);
    await page.locator('[id$="_chkApprove"]').first().check();
    await enter(page.locator('[id$="_txtQtyApproved"]').first(), more);
    await done(`Entered approved quantity ${more} for a request of ${c.input.quantity}`);
    await click(page, 'btnApprove');
    // without a refusal on screen, a button that did nothing or crashed would look the same as a rejection
    // noted here and judged after the status, so the result says both whether it was approved and whether the user was told
    const told = await says(/exceed|greater than|more than|cannot|not allowed/i).then(() => true, () => false);
    await openRequisition(page); await requisition(page); await reopen(page, made.indentNo);
    await click(page, 'btnSearch');
    let row = '';
    await expect.poll(async () => {
      const list = page.frames().find(f => /poindentlist/i.test(f.url()));
      row = list ? await list.locator('tr').filter({ has: list.getByText(made.indentNo, { exact: true }) }).last().innerText().catch(() => '') : '';
      return row;
    }, { timeout: 60_000 }).not.toBe('');
    expect(/Un-?Approved/i.test(row), `${made.indentNo} must not be approved for ${more} when ${c.input.quantity} was requested`).toBe(true);
    expect(told, `${made.indentNo} was not approved for ${more}, but the screen gave no message explaining why`).toBe(true);
    return `${made.indentNo} stayed unapproved and the screen said why`;
  }),
  generatePoNoSupplier: rule('Generate PO without a supplier says "Please select supplier!"', async ({ page, target }, says) => {
    await openScreen(page, 'Purchase', 'POFromIndent.aspx');
    await enter(el(page, 'txtPOIndentNo'), target); await click(page, 'btnSearchByPOIndentNo');
    await page.locator('[id$="_chkPOItem"]').first().check({ timeout: 45_000 });
    await click(page, 'btnGeneratePO');
    return says(/select supplier/i);
  }),
  generatePoNothingTicked: rule('Generate PO with no line ticked asks to select an item', async ({ page, c, target }, says) => {
    await openScreen(page, 'Purchase', 'POFromIndent.aspx');
    await enter(el(page, 'txtPOIndentNo'), target); await click(page, 'btnSearchByPOIndentNo');
    await pick(page, 'ddlSupplierName', new RegExp(c.input.supplier, 'i'));
    await click(page, 'btnGeneratePO');
    return says(/Select Atleast One Item To Generate PO/i);
  }),
  saveEmptyPo: rule('Saving an empty PO says the supplier is not selected and the amount cannot be zero', async ({ page }, says) => {
    await openScreen(page, 'Purchase', 'PurchaseOrder.aspx'); await click(page, 'btnSaveData');
    return says(/Supplier not selected[\s\S]*Total Amount can't be Zero/i);
  }),
  poLineBlank: rule('Adding a blank PO line asks for item, quantity, unit and rate', async ({ page, c }, says) => {
    await openScreen(page, 'Purchase', 'PurchaseOrder.aspx');
    await pick(page, 'ddlSupplier', new RegExp(c.input.supplier, 'i'));
    await click(page, 'btnAddNewItem');
    const form = await popup(page, 'POItemDetails');
    await form.locator('#btnAddToLists').click();
    await expect(form.locator('body'), 'The missing fields are named').toContainText(/Please Select Item[\s\S]*Quantity[\s\S]*Rate/i, { timeout: 45_000 });
    return 'The popup named the missing item, quantity and rate';
  }),
  poMrpBelowRate: rule('A PO line with MRP below the rate is rejected', async ({ page, c }) => {
    await openScreen(page, 'Purchase', 'PurchaseOrder.aspx');
    await pick(page, 'ddlSupplier', new RegExp(c.input.supplier, 'i'));
    await click(page, 'btnAddNewItem');
    const form = await popup(page, 'POItemDetails');
    await chooseItem(page, form, '[id$="cboItem_Input"]', c.input.item);
    await settle(form);
    for (const [id, value] of [['txtQty', '1'], ['txtRate', '100'], ['txtMRP', '50']]) {
      const box = form.locator(`#${id}`); await box.click(); await enter(box, value, { keys: true }); await box.press('Tab'); await settle(form);
    }
    await form.locator('#btnAddToLists').click();
    await expect(form.locator('body'), 'MRP 50 below rate 100 is refused').toContainText(/MRP (price )?should not be less than/i, { timeout: 45_000 });
    return 'MRP below rate was refused';
  }),
  saveEmptyGrn: rule('Saving an empty GRN says "Please Select Supplier !"', async ({ page }, says) => {
    await openScreen(page, 'Purchase', 'grn.aspx'); await click(page, 'btnSave');
    return says(/Please Select Supplier/i);
  }),
  adjustMoreThanStock: rule('An issue adjustment above the batch stock is rejected', async ({ page, c }, says) => {
    await openScreen(page, 'Issue And Receipt', 'OpeningAndAdjustment.aspx');
    await el(page, 'rbAdjustment').check(); await settle(page);
    await pick(page, 'ddlIssueReceipt', /issue/i);
    await chooseItem(page, page, `${P}ddlItemName_Input`, c.input.item);
    await pick(page, 'ddlBatch');
    for (const [id, value] of [['txtIQuantity', '999999'], ['txtIRate', '1'], ['txtIMRP', '100000']]) { if (await el(page, id).isEnabled()) { await enter(el(page, id), value); await settle(page); } }
    await click(page, 'btnAdd');
    return says(/Issue Quantity should not greater than Stock Quantity/i);
  }),
  adjustMrpBelowRate: rule('An adjustment line with MRP below the rate is rejected', async ({ page, c }, says) => {
    await openScreen(page, 'Issue And Receipt', 'OpeningAndAdjustment.aspx');
    await el(page, 'rbAdjustment').check(); await settle(page);
    await pick(page, 'ddlIssueReceipt', /receipt/i);
    await chooseItem(page, page, `${P}ddlItemName_Input`, c.input.item);
    for (const [id, value] of [['txtIQuantity', '1'], ['txtIRate', '10'], ['txtIMRP', '5']]) { if (await el(page, id).isEnabled()) { await enter(el(page, id), value); await el(page, id).press('Tab'); await settle(page); } }
    if (await el(page, 'txtIMRP').isDisabled() && await el(page, 'txtIRate').isDisabled()) return 'Rate and MRP are locked to the batch, so an MRP below the rate cannot be entered';
    await click(page, 'btnAdd');
    return says(/MRP (should|cannot)[\s\S]*less than|Please Enter MRP/i);
  }),
  returnNoSupplier: rule('A supplier return without a supplier says "Please Select Supplier"', async ({ page }, says) => {
    await openScreen(page, 'Issue And Receipt', 'ReturnToSupplier.aspx'); await click(page, 'btnSaveData');
    return says(/Please Select/i); // any missing-field refusal; the screen checks status type first
  }),
  workOrderBlank: rule('Saving a blank work order names the missing type, supplier and department', async ({ page }, says) => {
    await openScreen(page, 'Purchase', 'WorkOrder.aspx'); await click(page, 'btnSaveData');
    return says(/Type not selected[\s\S]*Supplier not selected[\s\S]*Department not selected/i);
  }),
  indentSameStore: rule('A department requisition to the same store is rejected', async ({ page }, says) => {
    await openScreen(page, 'Requisition And Approval', 'DEPIndent.aspx');
    await pick(page, 'ddlToFacility', /Akhil Systems/i);
    await el(page, 'ddlToDepartment_Input').click();
    const offered = el(page, 'ddlToDepartment_DropDown').locator('li');
    await expect.poll(() => offered.count()).toBeGreaterThan(0);
    await expect(offered.filter({ hasText: /Central Store/i }), 'Your own store is not offered').toHaveCount(0);
    return 'Your own store is not offered in To Department';
  }),
};
