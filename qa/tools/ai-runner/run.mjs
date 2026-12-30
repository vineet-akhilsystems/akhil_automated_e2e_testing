// Prototype: a small model drives the browser from a plain-English case. Code, not the model, decides PASS or FAIL.
//   node qa/tools/ai-runner/run.mjs <case.txt> <url> [--model qwen3.5:4b] [--hidden]
//   node qa/tools/ai-runner/run.mjs --replay <script.json> <url> [--hidden]      (no model used)
// Practice use only so far: it has no application sign-in, and it talks to a model on this computer.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const args = process.argv.slice(2);
const flag = name => { const i = args.indexOf(name); if (i < 0) return undefined; const [, v] = args.splice(i, 2); return v; };
const hidden = args.includes('--hidden') && args.splice(args.indexOf('--hidden'), 1);
const model = flag('--model') ?? 'qwen3.5:4b';
const replayFile = flag('--replay');
const [caseFile, url] = replayFile ? [null, args[0]] : args;
if (!url) { console.error('usage: run.mjs <case.txt> <url> [--model m] [--hidden] | --replay <script.json> <url>'); process.exit(2); }

const script = replayFile ? JSON.parse(fs.readFileSync(replayFile, 'utf8')) : null;
const caseText = script?.case ?? fs.readFileSync(caseFile, 'utf8');
const expected = [...caseText.matchAll(/^Expect:\s*(.+)$/gim)].map(m => m[1].trim());
if (!expected.length) { console.error('The case needs at least one "Expect: <text on screen>" line, or nothing can be judged.'); process.exit(2); }
const NEVER = /\b(delete|cancel|remove|log ?out|sign ?out)\b/i; // neither the model nor a saved script may press these

const out = path.join('qa', 'tools', 'ai-runner', 'out', String(Date.now()));
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: Boolean(hidden), slowMo: hidden ? 0 : 500, channel: process.env.PW_CHANNEL });
const page = await browser.newPage();
page.on('dialog', d => d.accept().catch(() => {}));
await page.goto(url);

const screenText = async () => (await page.locator('body').innerText()).replace(/[ \t]+/g, ' ');
const before = (await screenText()).toLowerCase();
const already = expected.filter(e => before.includes(e.toLowerCase()));
if (already.length) { console.error(`Already on screen before any step, so it proves nothing: ${already.join(' | ')}`); await browser.close(); process.exit(2); }
/** Numbers every visible control so the model can point at one. */
const observe = () => page.evaluate(() => (document.querySelectorAll('[data-ai]').forEach(e => e.removeAttribute('data-ai')), [...document.querySelectorAll('input,select,textarea,button,a[href],[role=option]')]
  .filter(e => e.offsetParent && !e.disabled).slice(0, 80).map((e, i) => {
    e.setAttribute('data-ai', i);
    const label = (e.labels?.[0]?.innerText || e.getAttribute('aria-label') || (e.tagName === 'INPUT' ? (['submit', 'button', 'reset'].includes(e.type) ? e.value : e.placeholder) : e.innerText) || e.id || '').trim().slice(0, 60);
    return { ref: i, kind: e.getAttribute('role') || e.tagName.toLowerCase(), label, value: e.value || '', id: e.id };
  })));

/** What the page said after a step, so the model learns whether it worked. */
const feedback = async () => {
  const message = (await page.locator('[role=status]').allInnerTexts()).join(' ').trim();
  const rows = await page.locator('tbody tr').count();
  return `message: "${message || 'none'}", table rows: ${rows}`;
};

async function ask(controls, history, text) {
  const prompt = `You operate a web page to carry out a test case. Reply with ONE next action as JSON.
TEST CASE:
${caseText}
CONTROLS you can use now (ref, kind, label, current value):
${controls.map(c => `${c.ref} ${c.kind} "${c.label}" ${c.value ? `value="${c.value}"` : ''}`).join('\n')}
TEXT ON SCREEN:
${text.slice(0, 1500)}
STEPS ALREADY DONE:
${history.join('\n') || 'none'}
Actions: "type" (put text into an input), "click" (a button, link or option), "done" (the case's steps are all carried out), "stop" (you cannot continue; say why).
After typing an item name, click the matching option to select it, then fill the other fields. Typing into a field again clears an earlier selection.
Each done step shows what the page said afterwards. Never repeat a field that already has the right value. If a message reports an error, fix its cause before pressing the same button again.`;
  const schema = { type: 'object', required: ['action', 'reason'], properties: { action: { enum: ['type', 'click', 'done', 'stop'] }, ref: { type: 'integer' }, text: { type: 'string' }, reason: { type: 'string' } } };
  const r = await fetch('http://127.0.0.1:11434/api/chat', { method: 'POST', signal: AbortSignal.timeout(240_000),
    body: JSON.stringify({ model, stream: false, think: false, format: schema, options: { temperature: 0, num_ctx: 8192 }, messages: [{ role: 'user', content: prompt }] }) });
  if (!r.ok) throw new Error(`Model request failed: ${r.status} ${(await r.text()).slice(0, 200)}`);
  return JSON.parse((await r.json()).message.content);
}

const steps = [], history = [];
let stopped = '', blocked = false;
const started = Date.now();
if (script) {
  for (const s of script.steps) {
    const at = page.locator(s.selector).first();
    try {
      if (s.action === 'type') await at.fill(s.text, { timeout: 15_000 });
      else {
        // judged by what the button says now, not by the label saved with the script
        const name = await at.evaluate(e => (e.value && e.tagName === 'INPUT' ? e.value : e.innerText || e.getAttribute('aria-label') || '').trim(), null, { timeout: 15_000 });
        if (NEVER.test(name)) { stopped = `Refused to press "${name}"`; break; }
        await at.click({ timeout: 15_000 });
      }
    }
    catch { stopped = `Saved step failed: ${s.action} ${s.label}`; break; }
    console.log(`replay  ${s.action} "${s.label}" ${s.text ?? ''}`);
  }
} else {
  for (let n = 1; n <= 20; n++) {
    const controls = await observe();
    let move;
    try { move = await ask(controls, history, await screenText()); }
    catch (e) { blocked = true; stopped = `The model did not answer: ${e.message}`; break; }
    if (move.action === 'done') break;
    if (move.action === 'stop') { stopped = `The model stopped: ${move.reason}`; break; }
    const c = controls.find(x => x.ref === move.ref);
    if (!c) { history.push(`${n}. invalid ref ${move.ref}`); console.log(`step ${n}  no control numbered ${move.ref}`); continue; }
    if (move.action === 'click' && NEVER.test(c.label)) { stopped = `Refused to press "${c.label}"`; break; }
    // pressing the same button again with nothing changed in between cannot help
    if (move.action === 'click' && steps.at(-1)?.action === 'click' && steps.at(-1).label === c.label) { stopped = `Pressing "${c.label}" again changed nothing`; break; }
    const at = page.locator(`[data-ai="${c.ref}"]`);
    const selector = c.id ? `#${c.id}` : c.kind === 'option' ? `[role=option]:text-is(${JSON.stringify(c.label)})` : `text=${c.label}`;
    try { if (move.action === 'type') await at.fill(move.text ?? '', { timeout: 10_000 }); else await at.click({ timeout: 10_000 }); }
    catch { history.push(`${n}. ${move.action} "${c.label}" failed`); console.log(`step ${n}  could not ${move.action} "${c.label}"`); continue; }
    steps.push({ action: move.action, selector, label: c.label, ...(move.action === 'type' ? { text: move.text } : {}) });
    console.log(`step ${String(n).padStart(2)}  ${move.action} "${c.label}" ${move.text && move.action === 'type' ? `"${move.text}"` : ''}   (${String(move.reason).slice(0, 80)})`);
    await page.waitForTimeout(400);
    history.push(`${n}. ${move.action} "${c.label}"${move.action === 'type' ? ` text="${move.text}"` : ''} -> ${await feedback()}`);
    await page.screenshot({ path: path.join(out, `${String(n).padStart(2, '0')}.png`) });
  }
}

// The verdict: every expected text must really be on the screen. The model has no say in it.
const final = (await screenText()).toLowerCase();
const missing = expected.filter(e => !final.includes(e.toLowerCase()));
const status = blocked ? 'BLOCKED' : missing.length || stopped ? 'FAIL' : 'PASS';
const shown = (await page.locator('[role=status]').allInnerTexts()).join(' ').trim();
await page.screenshot({ path: path.join(out, 'final.png') });
if (status === 'PASS' && !script) fs.writeFileSync(path.join(out, 'script.json'), JSON.stringify({ case: caseText, steps }, null, 2));
console.log(`\n${status} in ${Math.round((Date.now() - started) / 1000)}s${missing.length ? `\n  Not seen on screen: ${missing.join(' | ')}` : ''}${stopped ? `\n  ${stopped}` : ''}${missing.length && shown ? `\n  The screen said: ${shown}` : ''}\n  Evidence: ${out}`);
if (!hidden) await page.waitForTimeout(3000);
await browser.close();
process.exit(status === 'PASS' ? 0 : 1);
