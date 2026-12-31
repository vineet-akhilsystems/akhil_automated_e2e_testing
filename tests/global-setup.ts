import net from 'node:net';
import { chromium } from '@playwright/test';

// Gives each real test run its own id. Workers inherit process.env from here, so per-run files
// (results written as cases finish, values one case hands to a later one) go to
// qa/augastam/registration/results/runs/<REG_RUN_ID>/. Nothing is ever deleted: other processes on the
// machine (IDE extensions, the Playwright agents' MCP server) also start Playwright and previously
// wiped shared files in the middle of a run.
export default async function globalSetup() {
  process.env.REG_RUN_ID ??= `${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}-${process.pid}`;
  // Inventory signs in once: one browser stays open for the whole run and each case continues in it.
  // It has to live here, because Playwright replaces the worker process after every failed case.
  if (process.env.PORTAL_MODULE_ID !== 'miracle-inventory' && !process.env.ONE_LOGIN) return;
  const port = await new Promise<number>(resolve => {
    const probe = net.createServer().listen(0, '127.0.0.1', () => { const { port } = probe.address() as net.AddressInfo; probe.close(() => resolve(port)); });
  });
  const browser = await chromium.launch({
    headless: !process.argv.includes('--headed'),
    args: [`--remote-debugging-port=${port}`],
    ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}),
  });
  process.env.SHARED_BROWSER_URL = `http://127.0.0.1:${port}`;
  return () => browser.close();
}
