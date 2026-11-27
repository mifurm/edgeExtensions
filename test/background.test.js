import test from "node:test";
import assert from "node:assert/strict";

test("installs/removes browser rules and redirects open social tabs at schedule transitions", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date(2026, 10, 23, 8, 59).getTime() });
  const listeners = {};
  const alarms = new Map();
  let rules = [];
  let updates = 0;
  const redirected = [];
  const badges = [];
  const event = (name) => ({ addListener: (listener) => { listeners[name] = listener; } });

  globalThis.chrome = {
    runtime: {
      onInstalled: event("installed"),
      onStartup: event("startup"),
      getURL: (path) => `chrome-extension://test/${path}`,
    },
    alarms: {
      create: async (name, options) => { alarms.set(name, options); },
      onAlarm: event("alarm"),
    },
    declarativeNetRequest: {
      getDynamicRules: async () => rules,
      updateDynamicRules: async ({ removeRuleIds, addRules }) => {
        updates += 1;
        rules = [...rules.filter((rule) => !removeRuleIds.includes(rule.id)), ...addRules];
      },
    },
    action: {
      setBadgeText: async ({ text }) => { badges.push(text); },
      setBadgeBackgroundColor: async () => {},
    },
    tabs: {
      query: async () => [
        { id: 1, url: "https://www.youtube.com/watch?v=test" },
        { id: 2, url: "https://example.org" },
        { id: 3 },
      ],
      update: async (id, options) => { redirected.push({ id, ...options }); },
    },
  };
  t.after(() => { delete globalThis.chrome; });

  await import("../background.js");
  await listeners.installed();
  assert.equal(rules.length, 0);
  assert.equal(alarms.get("schedule-check").periodInMinutes, 1);
  assert.equal(alarms.get("schedule-boundary").when, new Date(2026, 10, 23, 9).getTime());

  t.mock.timers.setTime(new Date(2026, 10, 23, 9).getTime());
  await listeners.alarm({ name: "schedule-boundary" });
  assert.equal(rules.length, 1);
  assert.deepEqual(redirected, [{ id: 1, url: "chrome-extension://test/blocked.html" }]);
  assert.equal(badges.at(-1), "ON");

  await listeners.alarm({ name: "schedule-check" });
  assert.equal(updates, 1, "unchanged rules are not rewritten every minute");

  t.mock.timers.setTime(new Date(2026, 10, 23, 18).getTime());
  await listeners.alarm({ name: "schedule-boundary" });
  assert.equal(rules.length, 0);
  assert.equal(badges.at(-1), "");

  rules = [{ id: 1 }];
  t.mock.timers.setTime(new Date(2026, 10, 28, 12).getTime());
  await listeners.startup();
  assert.equal(rules.length, 0, "startup removes stale rules after time away");
  assert.equal(alarms.get("schedule-boundary").when, new Date(2026, 10, 30, 9).getTime());
});
