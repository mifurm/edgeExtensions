import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { BLOCKED_DOMAINS, blockingRule, isBlockedTime, isBlockedUrl, nextBoundary } from "../policy.js";

test("blocks only weekdays from 09:00 inclusive to 18:00 exclusive in local time", () => {
  for (const day of [23, 24, 25, 26, 27]) {
    assert.equal(isBlockedTime(new Date(2026, 10, day, 8, 59, 59)), false);
    assert.equal(isBlockedTime(new Date(2026, 10, day, 9)), true);
    assert.equal(isBlockedTime(new Date(2026, 10, day, 17, 59, 59)), true);
    assert.equal(isBlockedTime(new Date(2026, 10, day, 18)), false);
  }
  for (const day of [28, 29]) {
    assert.equal(isBlockedTime(new Date(2026, 10, day, 12)), false);
  }
});

test("finds the next boundary across exact boundaries, weekends and year rollover", () => {
  const cases = [
    [new Date(2026, 10, 23, 8), new Date(2026, 10, 23, 9)],
    [new Date(2026, 10, 23, 9), new Date(2026, 10, 23, 18)],
    [new Date(2026, 10, 23, 18), new Date(2026, 10, 24, 9)],
    [new Date(2026, 10, 27, 18), new Date(2026, 10, 30, 9)],
    [new Date(2026, 10, 28, 12), new Date(2026, 10, 30, 9)],
    [new Date(2026, 11, 31, 18), new Date(2027, 0, 1, 9)],
  ];
  for (const [now, expected] of cases) {
    assert.equal(nextBoundary(now).getTime(), expected.getTime());
  }
});

test("matches platform hosts and subdomains without matching lookalikes or unrelated URLs", () => {
  for (const domain of BLOCKED_DOMAINS) {
    assert.equal(isBlockedUrl(`https://${domain}/feed`), true);
    assert.equal(isBlockedUrl(`https://www.${domain}/feed`), true);
    assert.equal(isBlockedUrl(`https://${domain}.example.org/`), false);
  }
  for (const url of [undefined, "", "invalid", "https://notfacebook.com", "https://example.org/youtube.com", "file:///youtube.com", "chrome-extension://id/blocked.html"]) {
    assert.equal(isBlockedUrl(url), false);
  }
  assert.equal(isBlockedUrl("https://WWW.YOUTUBE.COM./"), true);
});

test("every blocked domain has matching host access and the redirect page is exposed", async () => {
  const manifest = JSON.parse(await readFile(new URL("../manifest.json", import.meta.url), "utf8"));
  assert.deepEqual(
    [...manifest.host_permissions].sort(),
    BLOCKED_DOMAINS.map((domain) => `*://*.${domain}/*`).sort(),
  );
  const rule = blockingRule();
  assert.deepEqual(rule.condition.requestDomains, BLOCKED_DOMAINS);
  assert.deepEqual(rule.condition.resourceTypes, ["main_frame"]);
  const page = rule.action.redirect.extensionPath.slice(1);
  assert.ok(manifest.web_accessible_resources.some((entry) => entry.resources.includes(page)));
  await readFile(new URL(`../${page}`, import.meta.url));
});
