import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const runner = fileURLToPath(new URL('../../qa/tools/ai-runner/run.mjs', import.meta.url));

function replay(t, html, steps) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-runner-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, 'page.html'), html);
  fs.writeFileSync(path.join(dir, 'script.json'), JSON.stringify({ case: 'Expect: Saved fine', steps }));
  return spawnSync(process.execPath, [runner, '--replay', 'script.json', pathToFileURL(path.join(dir, 'page.html')).href, '--hidden'], { cwd: dir, encoding: 'utf8', timeout: 90_000 });
}

test('a failed step is a FAIL even when the expected text is on screen', t => {
  const r = replay(t, '<button id="save" onclick="document.body.append(\'Saved fine\')">Save</button>',
    [{ action: 'click', selector: '#save', label: 'Save' }, { action: 'click', selector: '#gone', label: 'Post' }]);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /FAIL/);
});

test('a saved script cannot press a delete button, even one known only by its value', t => {
  const r = replay(t, '<input type="submit" id="btnDelete" value="Delete" onclick="document.body.append(\'Saved fine\')">',
    [{ action: 'click', selector: '#btnDelete', label: 'btnDelete' }]);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /Refused to press "Delete"/);
});
