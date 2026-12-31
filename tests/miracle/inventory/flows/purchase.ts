import { enter } from '../entry';
import { expect, type Frame, type Page } from '@playwright/test';
import { P, STORE, openScreen, settle } from '../inventory.page';
import type { Ctx, Step } from './types';

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const num = (v: string) => new RegExp(`^\\s*${esc(v)}(\\.0+)?\\s*$`);
const today = () => new Date().toLocaleDateString('en-GB'); // dd/MM/yyyy

export async function popup(page: Page, name: string) {
  let frame: Frame | undefined;
  await expect.poll(() => {
    frame = page.frames().find(f => new RegExp(`/${name}[^/]*\\.aspx`, 'i').test(f.url()));
    return Boolean(frame);
  }, { message: `${name} window opens`, timeout: 90_000 }).toBe(true);
  // some windows keep a request open, so a quiet network is waited for only briefly
  await frame!.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
  return frame!;
}

/** Fails with the application's own message when the expected one does not appear. */
async function expectMessage(page: Page, pattern: RegExp) {
  await expect.poll(async () => (await page.locator(`${P}lblMessage`).first().innerText().catch(() => '')).trim(),
    { message: `The screen says ${pattern}`, timeout: 90_000 }).toMatch(pattern);
  return (await page.locator(`${P}lblMessage`).first().innerText()).trim();
}

/** Types into a Telerik date or number box, which shows a read-only overlay until it is clicked. */
async function typeInto(at: Page | Frame, inputSelector: string, value: string) {
  const overlay = at.locator(`${inputSelector}_display`);
  const input = at.locator(inputSelector);
  await (await overlay.isVisible() ? overlay : input).click();
  await input.press('ControlOrMeta+a');
  await input.pressSequentially(value, { delay: 80 });
  await input.press('Tab');
  await settle(at);
}

// ---- Purchase Order ----

/** Runs Search PO for one number and returns the result columns, leaving the window open. */
async function searchPO(page: Page, poNo: string) {
  await page.locator(`${P}btnSearchPO`).click();
  const list = await popup(page, 'FindPurchaseOrder');
  await enter(list.locator('#txtNo'), poNo);
  await list.locator('#btnSearch').click();
  const row = list.locator(`tr:has(> td:text-is("${poNo}"))`).last();
  await expect(row, `${poNo} is listed in Search PO`).toBeVisible({ timeout: 60_000 });
  const cell = row.locator(':scope > td');
  // Select, PO No, PCA No, PO Date, Supplier, Net Amount, Created By, Verified By, Authorization, Authorized By, ..., GRN STATUS
  const text = async (i: number) => (await cell.nth(i).innerText()).trim();
  return {
    row, list,
    supplier: await text(4), amount: await text(5), verifiedBy: await text(7),
    authorization: await text(8), authorizedBy: await text(9), grnStatus: await text(12),
  };
}

const poGrid = (page: Page) => page.locator(`${P}gvItems`);

/** Opens a saved PO from Search PO and returns the columns Search showed for it. */
async function loadPO(page: Page, poNo: string) {
  const found = await searchPO(page, poNo);
  await found.row.getByText('Select', { exact: true }).click();
  await expect(page.locator(`${P}txtPONo`)).toHaveValue(poNo, { timeout: 60_000 });
  await settle(page);
  return found;
}

async function expectPOLine(page: Page, item: string, quantity: string, rate: string) {
  const line = poGrid(page).locator('tr', { hasText: item });
  await expect(line).toHaveCount(1);
  const cell = line.locator(':scope > td');
  await expect(cell.nth(2)).toHaveText(num(quantity));
  await expect(cell.nth(5)).toHaveText(num(rate));
}

/** The classic PO grid names the requisition each line came from. The Version 26 grid has no such column. */
async function expectRequisitionNo(page: Page, requisition: string, defect: Ctx['defect']) {
  if (/V26\.aspx/i.test(page.url()) && !(await poGrid(page).innerText()).includes(requisition)) {
    defect('The Purchase Order grid does not show the requisition number, so a PO line cannot be traced to its requisition');
    return;
  }
  await expect(poGrid(page)).toContainText(requisition);
}

async function generatePO({ page, c, target, done, defect }: Ctx) {
  const { item, quantity, rate, supplier } = c.input;
  await openScreen(page, 'Purchase', 'POFromIndent.aspx');
  await enter(page.locator(`${P}txtPOIndentNo`), target);
  await page.locator(`${P}btnSearchByPOIndentNo`).click();
  const line = page.locator(`${P}gvItem tr`, { hasText: item }).filter({ has: page.locator('[id$="_chkPOItem"]') });
  await expect(line, `${target} is listed as approved and without a PO`).toHaveCount(1, { timeout: 60_000 });
  await expect(line).toContainText(target);
  await done(`Loaded approved requisition ${target}`);

  await page.locator(`${P}ddlSupplierName_Input`).click();
  // The list shows every supplier twice, so take the first of the two.
  await page.locator(`${P}ddlSupplierName_DropDown li`).filter({ hasText: new RegExp(`^\\s*${esc(supplier)}\\s*$`, 'i') }).first().click();
  await settle(page);
  await line.locator('[id$="_chkPOItem"]').check();
  await page.locator(`${P}btnGeneratePO`).click();
  await page.waitForURL(/PurchaseOrder(V26)?\.aspx/i, { timeout: 90_000 });
  await expect(poGrid(page)).toContainText(item, { timeout: 90_000 });
  await expectRequisitionNo(page, target, defect);
  await done(`Generate PO opened a Purchase Order for ${target}`);

  await poGrid(page).locator('a', { hasText: item }).click();
  const details = await popup(page, 'POItemDetails');
  const rateBox = details.locator('#txtRate');
  await expect(rateBox).not.toHaveValue('', { timeout: 60_000 });
  // The line totals are recalculated on key strokes, so the rate has to be typed.
  await rateBox.click();
  await rateBox.press('ControlOrMeta+a');
  await rateBox.pressSequentially(rate, { delay: 150 });
  await rateBox.press('Tab');
  await settle(details);
  const gross = Number(quantity) * Number(rate);
  await expect.poll(async () => Number(await details.locator('#lblGrossAmount').inputValue()), { message: 'Gross amount follows the new rate' }).toBe(gross);
  await details.locator('#btnAddToLists').click();
  await expect(details.locator('#gvPOItems')).toContainText(Number(rate).toFixed(2), { timeout: 60_000 });
  await settle(details);
  await details.locator('#btnSave').click();
  await expectPOLine(page, item, quantity, rate);
  await settle(page);
  await done(`Entered rate ${rate}`);

  await enter(page.locator(`${P}txtRemarks`), c.input.remarks);
  // Remarks posts back when it loses focus; pressing Save during that postback loses the save.
  await page.locator(`${P}txtRemarks`).press('Tab');
  await settle(page);
  const cells = poGrid(page).locator('tr', { hasText: item }).locator(':scope > td');
  const total = Number(await cells.nth(13).innerText());
  expect(total, 'Line total is gross plus charges').toBeCloseTo(gross + Number(await cells.nth(12).innerText()), 2);
  await page.locator(`${P}btnSaveData`).click();
  const message = await expectMessage(page, /Record Saved.*PO No|Approval Level|Error|not /i);
  if (!/Record Saved\W*PO No\s*:/i.test(message)) throw new Error(`Save failed with: ${message}`);
  const poNo = message.split(':').pop()!.trim();
  await done(`Saved as ${poNo}`);

  await page.locator(`${P}btnNo`).click(); // "Do you want to print?"
  await settle(page);
  const found = await loadPO(page, poNo);
  expect(found.supplier).toBe(supplier);
  expect(Number(found.amount)).toBeCloseTo(total, 2);
  expect(found.authorization).toBe('Unauthorized');
  expect(found.grnStatus).toBe('GRN Pending');
  await expectPOLine(page, item, quantity, rate);
  await expectRequisitionNo(page, target, defect);
  await done('Reopened the PO and checked supplier, amount, status, item, quantity and rate');
  return { indentNo: poNo, actual: `PO ${poNo} saved from requisition ${target}, amount ${found.amount}, Unauthorized, GRN Pending` };
}

async function verifyPO({ page, c, target, done }: Ctx) {
  await openScreen(page, 'Purchase', 'PurchaseOrder.aspx');
  const before = await loadPO(page, target);
  expect(before.verifiedBy, `${target} is not verified yet`).toBe('');
  await expectPOLine(page, c.input.item, c.input.quantity, c.input.rate);
  await done(`Opened ${target}`);
  await page.locator(`${P}btnVerify`).click();
  await expectMessage(page, /PO Verification Succeeded/i);
  await done('Verified');
  const after = await searchPO(page, target);
  expect(after.verifiedBy, 'Search PO shows who verified').not.toBe('');
  await done(`Search PO shows Verified By ${after.verifiedBy}`);
  return { indentNo: target, actual: `${target} verified by ${after.verifiedBy}` };
}

async function authorizePO({ page, c, target, done }: Ctx) {
  await openScreen(page, 'Purchase', 'PurchaseOrder.aspx');
  const before = await loadPO(page, target);
  expect(before.verifiedBy, `${target} is verified`).not.toBe('');
  expect(before.authorization).toBe('Unauthorized');
  await expectPOLine(page, c.input.item, c.input.quantity, c.input.rate);
  await done(`Opened ${target}`);
  await page.locator(`${P}btnAuthorized`).click();
  await expectMessage(page, /Authorized Succeeded/i);
  await done('Authorized');
  const after = await searchPO(page, target);
  expect(after.authorization).toBe('Authorized');
  expect(after.authorizedBy, 'Search PO shows who authorized').not.toBe('');
  await done('Search PO shows the PO as Authorized');
  return { indentNo: target, actual: `${target} is Authorized by ${after.authorizedBy}` };
}

// ---- GRN ----

const grnGrid = (page: Page) => page.locator(`${P}gvItem`);

async function loadGRN(page: Page, grnNo: string) {
  await openScreen(page, 'Purchase', 'grn.aspx');
  await enter(page.locator(`${P}txtGrnNo`), grnNo);
  await page.locator(`${P}btnSearchByGrnNo`).click();
  await expect(grnGrid(page).locator('[id$="_txtqty"]'), `${grnNo} loads its line`).not.toHaveValue(/^(0(\.0+)?)?$/, { timeout: 60_000 });
  await settle(page);
}

async function expectGRNLine(page: Page, item: string, quantity: string) {
  const line = grnGrid(page).locator('tr', { hasText: item });
  await expect(line).toHaveCount(1);
  await expect(line.locator('[id$="_txtqty"]')).toHaveValue(num(quantity));
}

async function saveGRN({ page, c, target, done }: Ctx) {
  const { item, quantity, rate, supplier, mrp, expiry_date: expiryDate, remarks } = c.input;
  const batchNo = `${c.input.batch_prefix}${target.replace(/\W/g, '')}`;
  await openScreen(page, 'Purchase', 'grn.aspx');
  await enter(page.locator(`${P}txtPurchaseNo`), target);
  await page.locator(`${P}btnSearchByPoNo`).click();
  await expect(grnGrid(page), `${target} can be received`).toContainText(item, { timeout: 60_000 });
  await expect(page.locator(`${P}ddlSupplier_Input`)).toHaveValue(supplier);
  await settle(page);
  await done(`Loaded PO ${target} on the GRN`);

  await grnGrid(page).locator('tr', { hasText: item }).locator('[id$="_ibtnBatch"]').click();
  const batch = await popup(page, 'ItemBatchDetails');
  const field = (name: string) => `[id$="_${name}"]`;
  await enter(batch.locator(field('txtBatchNo')), batchNo);
  await typeInto(batch, field('dtExpiryDate_dateInput'), expiryDate);
  await typeInto(batch, field('txtBoxMRP'), mrp);
  await expect(batch.locator(field('txtBoxTotalQty'))).toHaveValue(num(quantity));
  await expect.poll(async () => Number(await batch.locator(field('txtBoxUnitCost')).inputValue())).toBe(Number(rate));
  await batch.locator('#ibtnProceed').click();
  await expectGRNLine(page, item, quantity);
  await expect(grnGrid(page).locator('[id$="_txtMRP"]')).toHaveValue(num(mrp));
  await settle(page);
  await done(`Entered batch ${batchNo}, expiry ${expiryDate}, MRP ${mrp}`);

  await enter(page.locator(`${P}txtChallanNO`), `DO-${batchNo}`);
  await typeInto(page, `${P}dtChallanDate_dateInput`, today());
  await enter(page.locator(`${P}txtBillNo`), `INV-${batchNo}`);
  await expect.poll(async () => Number(await page.locator(`${P}txtBillAmount`).inputValue()), { message: 'Bill amount is filled from the lines' }).toBeGreaterThan(0);
  await enter(page.locator(`${P}txtNarration`), remarks);
  await page.locator(`${P}txtNarration`).press('Tab');
  await settle(page);
  await done('Entered delivery order, challan date, invoice number and remarks');

  await page.locator(`${P}btnSave`).click();
  const message = await expectMessage(page, /Record Saved with GRN No|Please|Error|not /i);
  expect(message, 'Save message').toMatch(/Record Saved with GRN No\s*:/i);
  const grnNo = message.split(':').pop()!.trim();
  await done(`Saved as ${grnNo}`);

  await loadGRN(page, grnNo);
  await expect(page.locator(`${P}txtPurchaseNo`)).toHaveValue(target);
  await expect(page.locator(`${P}txtBillNo`)).toHaveValue(`INV-${batchNo}`);
  await expectGRNLine(page, item, quantity);
  await expect(page.locator(`${P}btnSaveAndPost`), 'A saved GRN can still be posted').toBeEnabled();
  await expect(grnGrid(page).locator('[id$="_txtMRP"]'), 'MRP is kept').toHaveValue(num(mrp));
  await grnGrid(page).locator('tr', { hasText: item }).locator('[id$="_ibtnBatch"]').click();
  const saved = await popup(page, 'ItemBatchDetails');
  await expect(saved.locator(field('txtBatchNo')), 'Batch number is kept').toHaveValue(batchNo);
  await expect(saved.locator(field('dtExpiryDate_dateInput')), 'Expiry date is kept').toHaveValue(expiryDate);
  await done('Reopened the GRN: PO, invoice number, quantity, batch, expiry and MRP are kept');
  return { indentNo: grnNo, actual: `GRN ${grnNo} saved against PO ${target} with batch ${batchNo}, not posted` };
}

/** Closing balance of the item in the store on Utility > Item Wise Stock. */
async function itemStock(page: Page, item: string) {
  await openScreen(page, 'Utility', 'ItemWiseStock.aspx');
  const search = page.locator(`${P}cboItem_cboItem_Input`);
  await search.click();
  await search.pressSequentially(item, { delay: 120 });
  await page.locator(`${P}cboItem_cboItem_DropDown li`).filter({ has: page.locator('td', { hasText: new RegExp(`^\\s*${esc(item)}\\s*$`, 'i') }) }).first().click();
  const table = page.locator('[id*="gvItemCurrentStock"]').first();
  await expect(table).toContainText('Akhil', { timeout: 60_000 });
  await settle(page);
  const row = table.locator('tr', { has: page.locator(`td:text-is("${STORE}")`) });
  return (await row.count()) ? Number(await row.locator(':scope > td').nth(4).innerText()) : 0;
}

async function postGRN({ page, c, target, done }: Ctx) {
  const { item, quantity } = c.input;
  const before = await itemStock(page, item);
  await done(`${STORE} stock of ${item} before posting: ${before}`);

  await loadGRN(page, target);
  await expectGRNLine(page, item, quantity);
  await done(`Opened ${target}`);
  await page.locator(`${P}btnSaveAndPost`).click();
  await expect(page.getByText(/GRN POSTED ON DATE/i)).toBeVisible({ timeout: 90_000 });
  await done('Posted');
  await settle(page);
  await loadGRN(page, target);
  await expect(page.locator(`${P}btnSaveAndPost`), 'A posted GRN cannot be posted again').toBeDisabled();
  await done('Reopened: Post GRN is disabled');

  const after = await itemStock(page, item);
  await done(`${STORE} stock of ${item} after posting: ${after}`);
  expect(after - before, `${STORE} stock goes up by the received quantity (${before} -> ${after})`).toBe(Number(quantity));
  const purchase = page.locator('[id*="LastPurchaseRates_gvItemDetails"] tr', { hasText: target });
  await expect(purchase, 'Last Purchase shows the posted GRN').toContainText('POST');
  return { indentNo: target, actual: `${target} posted; ${STORE} stock of ${item} went from ${before} to ${after}` };
}

export const purchaseSteps: Record<string, Step> = {
  generatePO: { expected: 'A purchase order is saved from the approved requisition and reopens with the same line', run: generatePO },
  verifyPO: { expected: 'Purchase order is verified', run: verifyPO },
  authorizePO: { expected: 'Verified purchase order becomes Authorized', run: authorizePO },
  saveGRN: { expected: 'GRN against the purchase order is saved with batch, expiry and MRP and is not yet posted', run: saveGRN },
  postGRN: { expected: 'Posting the GRN raises the store stock by the received quantity', run: postGRN },
};
