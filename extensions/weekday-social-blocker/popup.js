import { isBlockedTime, nextBoundary, RULE_ID } from "./policy.js";

async function updateStatus() {
  const now = new Date();
  const rules = await chrome.declarativeNetRequest.getDynamicRules();
  const installed = rules.some((rule) => rule.id === RULE_ID);
  const expected = isBlockedTime(now);
  document.querySelector("#status").textContent = installed ? "Blocking is on." : "Blocking is off.";
  document.querySelector("#next").textContent = installed !== expected
    ? "Schedule change pending. The browser normally updates within a minute."
    : `${expected ? "Unblocks" : "Blocks"} ${nextBoundary(now).toLocaleString(undefined, {
      weekday: "short", hour: "numeric", minute: "2-digit",
    })}.`;
}

function refresh() {
  updateStatus().catch((error) => {
    console.error("Could not read blocking status:", error);
    document.querySelector("#status").textContent = "Status unavailable.";
    document.querySelector("#next").textContent = "Check the extension's errors at edge://extensions.";
  });
}

refresh();
setInterval(refresh, 1000);
