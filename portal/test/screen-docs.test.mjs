import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { copyScreenDocs, instructions } from '../agent.mjs';

test('screen documents are copied into the job, markdown files only', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'screens-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const src = path.join(dir, 'screens'), dest = path.join(dir, 'job');
  fs.mkdirSync(src);
  fs.writeFileSync(path.join(src, '4.2-purchase-order.md'), '# PO');
  fs.writeFileSync(path.join(src, 'notes.txt'), 'no');
  fs.symlinkSync(path.join(src, 'notes.txt'), path.join(src, 'link.md'));
  assert.equal(copyScreenDocs(src, dest), 1);
  assert.deepEqual(fs.readdirSync(dest), ['4.2-purchase-order.md']);
  assert.equal(copyScreenDocs(path.join(dir, 'missing'), dest), 0);
});

test('the brief mentions screen documents only when there are some', () => {
  const module = { id: 'miracle-inventory', name: 'Inventory', area: 'Operations', productId: 'miracle' };
  assert.match(instructions({ kind: 'analyze', module, hasScreens: true }), /input\/screens\//);
  assert.doesNotMatch(instructions({ kind: 'analyze', module }), /input\/screens\//);
});
