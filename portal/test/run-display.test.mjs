import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import { DatabaseSync } from 'node:sqlite';
import { createRunDisplay } from '../run-display.mjs';
import { createQueue } from '../queue.mjs';

function database() {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT)');
  return db;
}

test('watching live is off until saved, and stays on this computer', () => {
  const db = database(), display = createRunDisplay(db, { canShowWindow: true });
  assert.deepEqual(display.get(), { watchLive: false, available: true });
  assert.equal(display.save({ watchLive: true }).watchLive, true);
  assert.equal(createRunDisplay(db, { canShowWindow: true }).get().watchLive, true);
  // "setting:" keys travel in the team snapshot; this one must not.
  assert.deepEqual(db.prepare("SELECT key FROM meta WHERE key LIKE 'setting:%'").all(), []);
  assert.throws(() => display.save({ watchLive: 'yes' }), /on or off/);
});

test('a computer with no screen cannot turn it on', () => {
  const display = createRunDisplay(database(), { canShowWindow: false });
  assert.throws(() => display.save({ watchLive: true }), /no screen/);
  assert.equal(display.get().watchLive, false);
});

async function launchOne(watchLive) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'display-'));
  const runs = new Map();
  const store = { runs: () => [...runs.values()], run: id => runs.get(id), saveRun: r => { runs.set(r.id, structuredClone(r)); } };
  const launches = [];
  const launch = (command, args, opts) => { const child = new EventEmitter(); child.stdout = null; child.pid = 0; launches.push({ args, env: opts.env, child }); return child; };
  const queue = createQueue(store, dir, [{ id: 'e', url: 'http://x.invalid', authDir: path.join(dir, 'auth') }], launch, null, () => null, { staggerMs: 1, workers: 3, watchLive: () => watchLive });
  const run = { id: 'run-1', environmentId: 'e', kind: 'tests', mode: 'automated', status: 'queued', results: [],
    module: { id: 'registration', adapter: 'registration', config: {} }, cases: [{ id: 'A' }, { id: 'B' }, { id: 'C' }] };
  store.saveRun(run); queue.pump(); await new Promise(r => setTimeout(r, 40));
  for (const l of launches) l.child.emit('exit', 0); // let the queue stop its timers
  return launches;
}

test('watching live opens one visible, slowed browser', async () => {
  const launches = await launchOne(true);
  assert.equal(launches.length, 1);
  assert.ok(launches[0].args.includes('--headed'));
  assert.equal(launches[0].env.SLOWMO, '400');
});

test('with watching off, runs stay hidden and parallel', async () => {
  const launches = await launchOne(false);
  assert.equal(launches.length, 3);
  assert.ok(launches.every(l => !l.args.includes('--headed') && l.env.SLOWMO === '0'));
});
