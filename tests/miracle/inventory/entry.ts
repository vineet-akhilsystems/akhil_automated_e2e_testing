// Every value the automation types is read back, and remembered. A test that carries on after the screen
// silently emptied or changed a field is testing something other than what it says.
import type { Locator } from '@playwright/test';

export type Entry = { field: string; typed: string; held: string; retyped?: boolean };
let list: Entry[] = []; // cases run one at a time in a worker
export const entries = () => list;
export const forgetEntries = () => { list = []; };
/** For choices made from a list, where nothing is typed. */
export const remember = (field: string, value: string) => { list.push({ field, typed: value, held: value }); };

const same = (a: string, b: string) =>
  a.trim() === b.trim() || (a.trim() !== '' && b.trim() !== '' && Number(a) === Number(b));

/** Waits for the partial reload that typing can start, which is what empties fields on these screens. */
async function quiet(box: Locator) {
  await new Promise(r => setTimeout(r, 800));
  await box.page().waitForFunction(() => !(window as any).Sys?.WebForms?.PageRequestManager?.getInstance()?.get_isInAsyncPostBack(), null, { timeout: 90_000 });
}

/** Types a value, checks the field still holds it, and records it. keys types one key at a time. */
export async function enter(box: Locator, value: string, { keys = false, mayChange = false } = {}) {
  const type = async () => {
    if (!keys) return box.fill(value);
    await box.fill('');
    await box.pressSequentially(value, { delay: 90 });
  };
  const field = ((await box.getAttribute('id')) ?? 'field').replace(/^.*_(?=[^_]+$)/, '');
  await type();
  await quiet(box);
  let held = await box.inputValue();
  const retyped = held === '' && value !== '';
  if (retyped) { await type(); await quiet(box); held = await box.inputValue(); }
  list.push({ field, typed: value, held, ...(retyped ? { retyped } : {}) });
  if (!mayChange && !same(held, value)) throw new Error(`${field} did not keep "${value}"; it holds "${held}"`);
  return held;
}
