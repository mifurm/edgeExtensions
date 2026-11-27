import { blockingRule, isBlockedTime, isBlockedUrl, nextBoundary, RULE_ID } from "./policy.js";

async function synchronize() {
  const now = new Date();
  const active = isBlockedTime(now);
  const rules = await chrome.declarativeNetRequest.getDynamicRules();
  const installed = rules.some((rule) => rule.id === RULE_ID);

  if (active !== installed) {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: [RULE_ID],
      addRules: active ? [blockingRule()] : [],
    });
  }

  await chrome.alarms.create("schedule-boundary", {
    when: nextBoundary(now).getTime(),
  });
  await chrome.action.setBadgeText({ text: active ? "ON" : "" });
  await chrome.action.setBadgeBackgroundColor({ color: "#245c46" });

  if (active) {
    const tabs = await chrome.tabs.query({});
    await Promise.all(tabs.filter((tab) => isBlockedUrl(tab.url) && tab.id !== undefined).map(
      async (tab) => {
        try {
          await chrome.tabs.update(tab.id, { url: chrome.runtime.getURL("blocked.html") });
        } catch (error) {
          console.warn(`Could not redirect social tab ${tab.id}:`, error);
        }
      },
    ));
  }
}

let pending = Promise.resolve();

function requestSync() {
  pending = pending.then(synchronize).catch((error) => {
    console.error("Social blocking synchronization failed:", error);
  });
  return pending;
}

async function initialize() {
  // Reconcile after sleep or local clock/time-zone changes, even between boundaries.
  await chrome.alarms.create("schedule-check", { periodInMinutes: 1 });
  await requestSync();
}

chrome.runtime.onInstalled.addListener(initialize);
chrome.runtime.onStartup.addListener(initialize);
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "schedule-check" || alarm.name === "schedule-boundary") {
    return requestSync();
  }
});
