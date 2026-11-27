# Weekday Social Blocker for Microsoft Edge

Blocks Facebook, Instagram, Threads, X/Twitter, TikTok, Reddit, Snapchat,
LinkedIn, Pinterest, YouTube, Twitch and Discord **Monday-Friday, 9:00 am
through 5:59 pm**, using your computer's local time. No account, build step,
dependencies or external service is needed.

For an independent, always-on dark-mode extension, see
[Everyday Dark Mode](../dark-mode/README.md). Load its folder separately in Edge.

## Install

1. Open `edge://extensions` in Microsoft Edge.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select `extensions/weekday-social-blocker`
   (this folder, containing [manifest.json](./manifest.json)).
4. Keep this folder in place. Optionally pin the extension to see its `ON` badge.
5. In the extension's details, ensure site access is allowed on all requested
   sites. InPrivate browsing is covered only if you enable **Allow in InPrivate**.
   Install the extension separately in any other Edge profiles you use.

New top-level visits to configured domains and their subdomains show a focus
page during blocked hours. Already-open social tabs are also redirected when
blocking starts, on browser startup, and during periodic checks. Their original
pages are not automatically restored; visit the sites again after blocked hours.
Other sites and embedded social content on other sites are not blocked.

Browser alarms target the schedule boundaries, with a once-per-minute check
for sleep, clock and time-zone changes. Browsers can delay alarms, so transitions
are not guaranteed to occur at the exact second. Rules remain installed while
the background worker sleeps and are reconciled on startup.

This is a voluntary focus aid: disabling the extension, changing your clock,
using another browser/profile or visiting an unlisted alternative domain can
bypass it. It is not a tamper-proof parental-control tool.

## Customize and test

The domain list and schedule are in [policy.js](./policy.js). If adding domains,
also add matching host permissions in [manifest.json](./manifest.json).
Common Pinterest regional domains are included, but the list is not exhaustive.
After editing, click **Reload** on the extension at `edge://extensions`.

With Node.js 20.11 or newer, run `npm test` in this folder, or
`npm test --workspace=weekday-social-blocker` from the repository root.
Tests cover local-time boundaries,
weekends, domain matching, permissions, rule transitions and already-open tabs.
For time-zone regression checks, run `TZ=America/New_York npm test` or
`TZ=Europe/Warsaw npm test`.

For a browser smoke test, open a listed platform and an unrelated site during
blocked hours. Only the social tab should show the focus page. Click the
extension icon to check the actual installed blocking-rule status. Outside
blocked hours, social platforms should open normally.
