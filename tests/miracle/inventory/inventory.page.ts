import { expect, type Frame, type Page } from '@playwright/test';

export const P = '#ctl00_ContentPlaceHolder1_';
export const STORE = 'Central Store';

const need = (name: string) => {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name} (set it in the environment that starts the portal)`);
  return v;
};

// WEB HIS rejects a reused session, so each case signs in itself. The portal gives its saved password to login
// runs only; test runs read MIRACLE_TEST_USER / MIRACLE_TEST_PASS from the environment the portal was started with.
export async function signIn(page: Page) {
  await page.context().clearCookies();
  await page.goto(new URL('/Login.aspx', process.env.BASE_URL ?? 'http://10.0.7.7:847').href);
  await page.locator('#txtUserID').fill(need('MIRACLE_TEST_USER'));
  await page.locator('#txtPassword').fill(need('MIRACLE_TEST_PASS'));
  await page.locator('#txtPassword').press('Tab');
  await expect(page.locator('#ddlFacility_Input')).not.toHaveValue('Facility', { timeout: 30_000 });
  // The button was btnvalid in earlier builds and btnLogin in the current one.
  await page.locator('#btnvalid, #btnLogin').click();
  await expect(page.locator('#txtPassword')).toBeHidden({ timeout: 60_000 });
}

export async function openInventory(page: Page) {
  // ASP.NET AJAX rejects clicks raised from a strict-mode evaluate stack, so defer the row click.
  await page.locator('[id$="_tblM"]').first().waitFor({ state: 'attached' });
  await page.evaluate(() => setTimeout(() => {
    const cell = [...document.querySelectorAll('[id$="_tblM"]')].find(e => e.textContent?.trim() === 'Inventory');
    cell?.closest('tr')?.click();
  }, 0));
  await page.waitForURL(/ChangeStore(V26)?\.aspx/, { timeout: 60_000 });
}

export async function chooseStore(page: Page) {
  // Version 26 opens an "All Module" overlay over this page for a few seconds.
  if (/V26/i.test(page.url())) {
    const overlay = page.locator('.overlay.active');
    await overlay.first().waitFor({ state: 'visible', timeout: 15_000 }).catch(() => {});
    if (await overlay.count()) {
      await page.locator('.toggle-icon.icon-top').first().click();
      await expect(overlay, 'The All Module overlay closes').toHaveCount(0);
    }
  }
  await page.locator(`${P}ddlStore_Input`).click({ timeout: 60_000 });
  await page.locator(`${P}ddlStore_DropDown li`, { hasText: STORE }).click();
  await expect(page.locator(`${P}ddlStore_Input`)).toHaveValue(STORE);
  await page.waitForLoadState('networkidle');
  await page.locator(`${P}btnSave`).click();
  await page.waitForURL(url => !url.pathname.includes('ChangeStore'), { timeout: 60_000 });
}

const SCREENS: Record<string, { label: string; path: string; v26?: string }> = {
  'POIndent.aspx': { label: 'PO Requisition', path: '/Pharmacy/Indent/POIndent.aspx' },
  // Version 26 copy of PO Requisition. Its Save is broken, so it has its own case and the chain uses the classic screen.
  'POIndentV26.aspx': { label: 'PO Requisition', path: '/Pharmacy/Indent/POIndentV26.aspx' },
  'POFromIndent.aspx': { label: 'PO From Requisition', path: '/Pharmacy/Indent/POFromIndent.aspx', v26: '/Pharmacy/Indent/POFromIndentV26.aspx' },
  'PurchaseOrder.aspx': { label: 'Purchase Order', path: '/Pharmacy/PurchaseOrder/PurchaseOrder.aspx', v26: '/Pharmacy/PurchaseOrder/PurchaseOrderV26.aspx' },
  'grn.aspx': { label: 'GRN (Good Receipt Notes)', path: '/Pharmacy/GRN/grn.aspx', v26: '/Pharmacy/GRN/grnV26.aspx' },
  'IndentApproval.aspx': { label: 'PO Requisition Status', path: '/Pharmacy/Indent/IndentApproval.aspx', v26: '/Pharmacy/Indent/IndentApprovalV26.aspx' },
  'OpeningAndAdjustment.aspx': { label: 'Opening Bal./Adj.', path: '/Pharmacy/Transaction/OpeningAndAdjustment.aspx', v26: '/Pharmacy/Transaction/OpeningAndAdjustmentV26.aspx' },
  'ReturnToSupplier.aspx': { label: 'Supplier Return', path: '/Pharmacy/Transaction/ReturnToSupplier.aspx', v26: '/Pharmacy/Transaction/ReturnToSupplierV26.aspx' },
  'WorkOrder.aspx': { label: 'Work Order', path: '/Pharmacy/PurchaseOrder/WorkOrder.aspx', v26: '/Pharmacy/PurchaseOrder/WorkOrderV26.aspx' },
  'DEPIndent.aspx': { label: 'Dept Requisition', path: '/Pharmacy/Indent/DEPIndent.aspx', v26: '/Pharmacy/Indent/DEPIndentV26.aspx' },
  'ItemWiseStock.aspx': { label: 'Item Wise Stock', path: '/Pharmacy/Master/ItemWiseStock.aspx' },
};

/** Screens that could not be reached by clicking, so were opened by address. Reported in each case's result. */
export const openedByAddress = new Set<string>();

export const menuLink = (page: Page, label: string) =>
  page.locator('a.rmLink:not(.rmRootLink)').filter({ hasText: new RegExp(`^\\s*${label.replace(/[()]/g, '\\$&')}\\s*$`) }).first();

export async function hoverMenu(page: Page, menu: string, link: ReturnType<typeof menuLink>) {
  // The hover menu sometimes does not open on the first try, so retry the hover only.
  await page.waitForLoadState('networkidle');
  await expect(async () => {
    await page.mouse.move(0, 0);
    await page.locator('a.rmRootLink', { hasText: new RegExp(`^\\s*${menu}\\s*$`) }).hover();
    await expect(link).toBeVisible({ timeout: 3000 });
  }).toPass({ timeout: 45_000 });
}

export async function openScreen(page: Page, menu: string, file: string) {
  const screen = SCREENS[file];
  if (!screen) throw new Error(`No screen is mapped for ${file}`);
  const link = menuLink(page, screen.label);
  await link.waitFor({ state: 'attached', timeout: 60_000 });
  const href = (await link.getAttribute('href')) ?? '';
  if (!/\/Default\.aspx/i.test(href)) {
    await hoverMenu(page, menu, link);
    // A screen can take well over 10s to load, so click once and never click again while it is loading.
    await link.click({ timeout: 90_000 });
  } else {
    // Version 26 menu items point to Default.aspx and show no screen (checked by the "menu" case).
    // Open the screen the way the application navigates, keeping the session token from the menu link.
    openedByAddress.add(screen.label);
    // Version 26 has its own copy of most screens, and the application redirects to them itself.
    const url = href.replace(/\/Default\.aspx/i, screen.v26 ?? screen.path).replace('Mpg=', 'MPG=');
    await Promise.all([
      page.waitForEvent('load', { timeout: 90_000 }),
      page.evaluate(to => { setTimeout(() => { window.location.href = to; }, 0); }, url),
    ]);
  }
  await page.waitForURL(u => [screen.path, screen.v26 ?? screen.path].some(path => u.pathname.toLowerCase().endsWith(path.toLowerCase())), { timeout: 90_000 });
  await page.waitForLoadState('networkidle');
}

export async function openRequisition(page: Page) {
  await openScreen(page, 'Requisition And Approval', 'POIndent.aspx');
  await expect(page.locator(`${P}btnSaveData`)).toBeVisible({ timeout: 90_000 });
}

/** Waits until the ASP.NET AJAX postback raised by the last action has finished. */
export async function settle(at: Page | Frame) {
  await new Promise(r => setTimeout(r, 800)); // AutoPostBack is raised on a timer
  await at.waitForFunction(() => !(window as any).Sys?.WebForms?.PageRequestManager?.getInstance()?.get_isInAsyncPostBack(), null, { timeout: 90_000 });
  // a quiet network is best effort: some windows keep a request open
  await at.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
}

export const grid = (page: Page) => page.locator('[id^="ctl00_ContentPlaceHolder1_gvStore"]').first();

export async function expectLine(page: Page, item: string, quantity: string, defect: (what: string) => void) {
  await expect(grid(page)).toContainText(item, { timeout: 60_000 });
  // Version 26 reuses the classic code, which hides grid columns by position and so hides Quantity.
  // That fails the case, but the document is still saved, so the later cases can run.
  if (/V26\.aspx/i.test(page.url()) && await page.locator('[id$="_lblQty"]').count() === 0) {
    defect('The PO Requisition grid has no Quantity column, so the user cannot see the quantity being requested');
    return;
  }
  const qty = page.locator('[id$="_lblQty"]');
  await expect(qty).toHaveCount(1);
  await expect(qty).toHaveText(new RegExp(`^\\s*${quantity}(\\.0+)?\\s*$`));
}

/** Opens the Search window and returns the row of one requisition, with its status columns. */
export async function findInSearch(page: Page, indentNo: string) {
  await page.locator(`${P}btnSearch`).click();
  let row;
  await expect.poll(async () => {
    const list = page.frames().find(f => f.url().includes('POIndentList'));
    // Exact match: 26-27/2 must not pick up 26-27/20.
    row = list?.locator('tr').filter({ has: list.getByText(indentNo, { exact: true }) }).last();
    return row ? await row.isVisible().catch(() => false) : false;
  }, { message: `${indentNo} is listed in Search`, timeout: 60_000 }).toBe(true);
  return row! as ReturnType<Page['locator']>;
}

export async function reopen(page: Page, indentNo: string) {
  const row = await findInSearch(page, indentNo);
  await row.getByText('Select', { exact: true }).click();
  await expect(page.locator(`${P}txtIndentNo`)).toHaveValue(indentNo, { timeout: 60_000 });
}
