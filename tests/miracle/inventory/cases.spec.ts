import fs from 'node:fs';
import path from 'node:path';
import { expect, type TestInfo } from '@playwright/test';
import { test, goHome } from './session';
import { attachCaseResult, captureEvidence, readCasesSnapshot } from '../../fixtures/evidence';
import { openRequisition, openedByAddress } from './inventory.page';
import { entries, forgetEntries } from './entry';
import { moduleDir } from '../../shared/module-paths';
import { requisitionSteps } from './flows/requisition';
import { purchaseSteps } from './flows/purchase';
import { departmentSteps } from './flows/department';
import { stockSteps } from './flows/stock';
import { ruleSteps } from './flows/rules';
import { screenSteps } from './flows/screens';
import { loginSteps } from './flows/login';
import type { Case, Step } from './flows/types';

const steps: Record<string, Step> = { ...requisitionSteps, ...purchaseSteps, ...departmentSteps, ...stockSteps, ...ruleSteps, ...screenSteps, ...loginSteps };
const cases = readCasesSnapshot<Case>().cases;
// Document numbers produced in this run. Playwright starts a new worker after a failed case, so they are kept in a file.
const createdFile = (info: TestInfo) => path.join(info.project.outputDir, 'created-documents.json');
const readCreated = (info: TestInfo): Record<string, string> =>
  fs.existsSync(createdFile(info)) ? JSON.parse(fs.readFileSync(createdFile(info), 'utf8')) : {};
const keepCreated = (info: TestInfo, id: string, number: string) => {
  fs.mkdirSync(info.project.outputDir, { recursive: true });
  fs.writeFileSync(createdFile(info), JSON.stringify({ ...readCreated(info), [id]: number }));
};

// What was typed and which document came out, kept across runs.
const MEMORY = path.join(moduleDir('qa', 'miracle', 'inventory'), 'results', 'entered.jsonl');

test.describe('Inventory automated cases', () => {
  // These cases create and post real records, so a failed one is never repeated automatically.
  test.describe.configure({ retries: 0 });

  for (const c of cases) {
    test(`${c.id} ${c.title}`, async ({ page }, info: TestInfo) => {
      test.skip(c.enabled === false, 'Disabled in portal');
      // Screens here can take over a minute, and watching live slows every step.
      test.setTimeout(Math.max(info.timeout, 480_000));
      openedByAddress.clear();
      forgetEntries();
      const started = Date.now();
      const trail: string[] = [];
      const mismatches: string[] = [];
      const done = async (name: string) => { trail.push(name); await captureEvidence(page, info, c.id, `${trail.length} ${name}`); };
      const ref = /^\{\{\w+@([\w-]+)\}\}$/.exec(c.target ?? '')?.[1];
      const target = ref ? readCreated(info)[ref] ?? '' : c.target ?? '';
      let status = 'PASS';
      let actual = '';
      let indentNo = target;
      const defects = new Set<string>(); // wrong behaviour that does not stop the document from being made
      const defect = (what: string) => { defects.add(what); };
      page.on('dialog', d => { trail.push(`Dialog accepted: ${d.message()}`); d.accept().catch(() => {}); });
      if (ref && !target) {
        status = 'BLOCKED';
        actual = `Not run: ${ref ?? 'the earlier case'} produced no document number`;
      } else {
        try {
          const signedIn = await goHome(page, info);
          if (signedIn) console.log(`${c.id}: ${signedIn}`);
          // The menu case stays on the home page to click the menu itself; rule and screen checks open their own screen.
          if (c.action !== 'menu' && !(c.action in ruleSteps) && !(c.action in screenSteps) && !(c.action in loginSteps)) { await openRequisition(page); await done('Opened PO Requisition'); }
          const step = steps[c.action];
          if (!step) throw new Error(`Unknown action "${c.action}"`);
          ({ actual, indentNo } = await step.run({ page, c, target, done, defect }));
          if (openedByAddress.size) actual += `. Opened by address because the menu shows no screen: ${[...openedByAddress].join(', ')}`;
          keepCreated(info, c.id, indentNo); // only a step that completed hands its number to the next one
          if (defects.size) {
            status = 'FAIL';
            mismatches.push(...defects);
            actual = `${[...defects].join('. ')}. ${actual}`;
          }
        } catch (e) {
          // A lost connection says nothing about the application, so it is not a failure of it.
          const offline = e instanceof Error && /net::ERR_(INTERNET_DISCONNECTED|NETWORK_CHANGED|ADDRESS_UNREACHABLE|CONNECTION_\w+|NAME_NOT_RESOLVED)|goto: Timeout/.test(e.message);
          status = offline ? 'BLOCKED' : 'FAIL';
          actual = `${offline ? 'The server could not be reached. ' : ''}Stopped after "${trail.at(-1) ?? 'start'}": ${(e instanceof Error ? e.message : String(e)).split('\n').slice(0, 4).join(' ').replace(/\u001b\[[0-9;]*m/g, '')}`;
          if (!offline) mismatches.push(actual, ...defects);
          if (defects.size) actual = `${[...defects].join('. ')}. ${actual}`;
          await captureEvidence(page, info, c.id, 'Failure');
        }
      }
      const expected = steps[c.action]?.expected ?? '';
      for (const e of entries()) trail.push(`Entered ${e.field}: "${e.typed}"${e.held === e.typed ? '' : ` (the field holds "${e.held}")`}${e.retyped ? ' (typed twice: the screen emptied it)' : ''}`);
      fs.mkdirSync(path.dirname(MEMORY), { recursive: true });
      fs.appendFileSync(MEMORY, JSON.stringify({ at: new Date().toISOString(), run: process.env.PORTAL_RUN_ID ?? '', case: c.id, status, document: indentNo, entered: entries() }) + '\n');
      await attachCaseResult(info, { id: c.id, title: c.title, status, verificationPerformed: status !== 'BLOCKED', expected, actual, mismatches, steps: trail, indentNo, durationMs: Date.now() - started } as never);
      expect(mismatches, `${c.id}: expected vs actual`).toEqual([]);
      expect(status, actual).toBe('PASS'); // a BLOCKED case verified nothing, so it must not count as passed
    });
  }
});
