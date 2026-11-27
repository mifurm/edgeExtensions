export const BLOCKED_DOMAINS = [
  "facebook.com", "fb.com", "fb.watch", "instagram.com",
  "threads.net", "threads.com", "twitter.com", "x.com", "tiktok.com",
  "reddit.com", "redd.it", "snapchat.com", "linkedin.com",
  "pinterest.com", "pinterest.co.uk", "pinterest.ca", "pinterest.de",
  "pinterest.fr", "pinterest.es", "pinterest.it", "pinterest.com.au",
  "pinterest.jp", "pinterest.com.mx", "pin.it",
  "youtube.com", "youtu.be", "youtube-nocookie.com", "twitch.tv",
  "discord.com", "discord.gg", "discordapp.com",
];

export const RULE_ID = 1;

export function isBlockedTime(now = new Date()) {
  const day = now.getDay();
  return day >= 1 && day <= 5 && now.getHours() >= 9 && now.getHours() < 18;
}

export function nextBoundary(now = new Date()) {
  const boundary = new Date(now);
  for (let offset = 0; offset <= 7; offset += 1) {
    boundary.setFullYear(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    if (boundary.getDay() === 0 || boundary.getDay() === 6) continue;
    for (const hour of [9, 18]) {
      boundary.setHours(hour, 0, 0, 0);
      if (boundary > now) return boundary;
    }
  }
  throw new Error("Could not determine the next weekday boundary.");
}

export function isBlockedUrl(value) {
  if (!value) return false;
  let url;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
  return BLOCKED_DOMAINS.some(
    (domain) => hostname === domain || hostname.endsWith(`.${domain}`),
  );
}

export function blockingRule() {
  return {
    id: RULE_ID,
    priority: 1,
    action: {
      type: "redirect",
      redirect: { extensionPath: "/blocked.html" },
    },
    condition: {
      requestDomains: BLOCKED_DOMAINS,
      resourceTypes: ["main_frame"],
    },
  };
}
