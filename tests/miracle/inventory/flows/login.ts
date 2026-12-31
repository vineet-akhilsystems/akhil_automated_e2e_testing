// Sign-in checks. Each uses its own empty browser context, so the run's one signed-in session is left alone.
// Wrong passwords are only tried with made-up user names, so no real account can be locked.
import { expect, type Page } from '@playwright/test';
import { signIn } from '../inventory.page';
import { enter } from '../entry';
import type { Ctx, Step } from './types';

const LOGIN = () => new URL('/Login.aspx', process.env.BASE_URL ?? 'http://10.0.7.7:847').href;
const CRASH = /Server Error in[^\n]*|Runtime Error|Object reference not set[^\n]*|potentially dangerous[^\n]*|Incorrect syntax near[^\n]*|SqlException[^\n]*/i;
const lines = async (page: Page) => (await page.locator('body').innerText()).split('\n').map(l => l.trim()).filter(Boolean);

async function fresh(ctx: Ctx, check: (page: Page) => Promise<string>) {
  const context = await ctx.page.context().browser()!.newContext({ viewport: { width: 1600, height: 900 } });
  const page = await context.newPage();
  try { return { indentNo: ctx.target, actual: await check(page) }; }
  catch (e) {
    await ctx.page.setContent(`<img style="width:100%" src="data:image/png;base64,${(await page.screenshot()).toString('base64')}">`).catch(() => {});
    throw e;
  } finally { await context.close(); }
}

/** Tries to sign in and expects to be refused: still on the sign-in page, told why, and no server error. */
async function refused(page: Page, user: string, password: string) {
  const alerts: string[] = [];
  page.on('dialog', d => { alerts.push(d.message()); d.accept().catch(() => {}); });
  await page.goto(LOGIN());
  const before = new Set(await lines(page));
  if (user) await enter(page.locator('#txtUserID'), user, { mayChange: true });
  if (password) await page.locator('#txtPassword').fill(password); // never recorded
  await page.locator('#txtPassword').press('Tab');
  await page.locator('#btnvalid, #btnLogin').click();
  const answer = async () => [...alerts, ...(await lines(page)).filter(l => !before.has(l))].join(' ').trim();
  await expect.poll(answer, { message: 'Refused without any message', timeout: 20_000 }).not.toBe('');
  const said = (await answer()).slice(0, 200);
  expect(CRASH.exec(await page.locator('body').innerText())?.[0] ?? '', 'No server error').toBe('');
  await expect(page.locator('#txtPassword'), 'Still on the sign-in page').toBeVisible();
  return { said, text: `Refused. The screen said "${said}"` };
}

const step = (expected: string, check: (page: Page, ctx: Ctx) => Promise<string>): Step =>
  ({ expected, run: ctx => fresh(ctx, page => check(page, ctx)) });

export const loginSteps: Record<string, Step> = {
  loginValid: step('A correct user and password signs in', async page => { await signIn(page); return 'Signed in and left the sign-in page'; }),
  loginEmpty: step('Signing in with nothing entered is refused with a message', async page => (await refused(page, '', '')).text),
  loginNoPassword: step('A user name without a password is refused', async (page, { c }) => (await refused(page, c.input.username, '')).text),
  loginUnknownUser: step('An unknown user is refused, without saying whether the user exists', async (page, { c }) => {
    const r = await refused(page, c.input.username, 'not-a-real-password');
    expect(r.said, 'The message must not reveal that the user name is unknown').not.toMatch(/user (name )?(does not|not) (exist|found)|invalid user ?name\b(?!.*password)/i);
    return r.text;
  }),
  loginQuoteInName: step('A quote and SQL-like text in the user name is refused without a server error', async (page, { c }) => (await refused(page, c.input.username, 'not-a-real-password')).text),
  loginLongName: step('A 500-character user name is refused without a server error', async page => (await refused(page, 'a'.repeat(500), 'not-a-real-password')).text),
  loginPasswordHidden: step('The password box hides what is typed', async page => {
    await page.goto(LOGIN());
    await expect(page.locator('#txtPassword')).toHaveAttribute('type', 'password');
    return 'The password box is masked';
  }),
  loginNeeded: step('An inventory screen opened without signing in shows no data', async page => {
    await page.goto(new URL('/Pharmacy/Indent/POIndent.aspx', process.env.INVENTORY_URL ?? 'http://10.0.7.7:9211').href);
    await page.waitForLoadState('networkidle').catch(() => {});
    await expect(page.locator('[id$="_btnSaveData"]'), 'The screen must not be usable without signing in').toHaveCount(0);
    return `Without a session the address ended at ${new URL(page.url()).pathname}`;
  }),
};
