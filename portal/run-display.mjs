import { check } from './registry.mjs';

// Whether automated runs open a visible browser. It depends on the computer running the portal, so the key
// deliberately lacks the "setting:" prefix that would copy it to teammates in the shared snapshot.
const KEY = 'local:run-display';
const hasScreen = () => process.platform !== 'linux' || Boolean(process.env.DISPLAY || process.env.WAYLAND_DISPLAY);

export function createRunDisplay(db, { canShowWindow = hasScreen() } = {}) {
  const get = () => {
    const row = db.prepare('SELECT value FROM meta WHERE key=?').get(KEY);
    return { watchLive: canShowWindow && Boolean(row && JSON.parse(row.value).watchLive), available: canShowWindow };
  };
  return {
    get,
    save(body) {
      check(typeof body?.watchLive === 'boolean', 'Watch automation live must be on or off.');
      check(canShowWindow || !body.watchLive, 'The computer running Test Studio has no screen, so it cannot show the browser.', 409);
      db.prepare('INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(KEY, JSON.stringify({ watchLive: body.watchLive }));
      return get();
    },
  };
}
