async function updateBadge(enabled) {
  await chrome.action.setBadgeText({ text: enabled ? "ON" : "OFF" });
  await chrome.action.setBadgeBackgroundColor({ color: enabled ? "#334155" : "#64748b" });
  await chrome.action.setTitle({
    title: `Everyday Dark Mode: ${enabled ? "on" : "off"} - click to toggle`,
  });
}

async function initialize() {
  const { enabled } = await chrome.storage.local.get({ enabled: true });
  await updateBadge(enabled);
}

function reportError(error) {
  console.error("Everyday Dark Mode could not update its settings:", error);
}

let pending = Promise.resolve();

chrome.action.onClicked.addListener(() => {
  pending = pending.then(async () => {
    const { enabled } = await chrome.storage.local.get({ enabled: true });
    await chrome.storage.local.set({ enabled: !enabled });
  }).catch(reportError);
  return pending;
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.enabled) {
    return updateBadge(changes.enabled.newValue ?? true).catch(reportError);
  }
});

chrome.runtime.onInstalled.addListener(() => initialize().catch(reportError));
chrome.runtime.onStartup.addListener(() => initialize().catch(reportError));
