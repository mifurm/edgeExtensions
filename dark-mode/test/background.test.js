import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

test("defaults on, persists toolbar toggles and restores the saved badge on startup", async () => {
  const listeners = {};
  const event = (name) => ({ addListener: (listener) => { listeners[name] = listener; } });
  let saved = {};
  const badges = [];
  const titles = [];
  const errors = [];
  let failWrite = false;
  const chrome = {
    runtime: { onInstalled: event("installed"), onStartup: event("startup") },
    action: {
      onClicked: event("clicked"),
      setBadgeText: async ({ text }) => { badges.push(text); },
      setBadgeBackgroundColor: async () => {},
      setTitle: async ({ title }) => { titles.push(title); },
    },
    storage: {
      onChanged: event("changed"),
      local: {
        get: async (defaults) => ({ ...defaults, ...saved }),
        set: async ({ enabled }) => {
          if (failWrite) throw new Error("Write failed");
          const oldValue = saved.enabled;
          saved = { enabled };
          await listeners.changed({ enabled: { oldValue, newValue: enabled } }, "local");
        },
      },
    },
  };
  const source = await readFile(new URL("../background.js", import.meta.url), "utf8");
  vm.runInNewContext(source, { chrome, console: { error: (...args) => errors.push(args) } });

  await listeners.installed();
  assert.equal(badges.at(-1), "ON");
  await listeners.clicked();
  assert.equal(saved.enabled, false);
  assert.equal(badges.at(-1), "OFF");
  await listeners.startup();
  assert.equal(badges.at(-1), "OFF");
  await Promise.all([listeners.clicked(), listeners.clicked()]);
  assert.equal(saved.enabled, false, "rapid clicks must not lose a toggle");
  assert.match(titles.at(-1), /off - click to toggle/);

  failWrite = true;
  await listeners.clicked();
  assert.equal(errors.length, 1, "storage failures must be reported");
  assert.equal(saved.enabled, false);
  failWrite = false;
  await listeners.clicked();
  assert.equal(saved.enabled, true, "a failed write must not break later toggles");
});
