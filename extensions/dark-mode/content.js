(() => {
  const activeAttribute = "data-everyday-dark-active";
  const backdropAttribute = "data-everyday-dark-backdrop";
  const themeAttributes = ["class", "style", "data-theme", "data-color-mode", "data-bs-theme"];
  const preferredDark = matchMedia("(prefers-color-scheme: dark)");
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  let enabled = false;
  let scheduled;
  let observedRoot;
  let observedBody;

  if (!context) {
    console.error("Everyday Dark Mode needs a 2D canvas to detect page colors.");
    return;
  }

  function pageColors(root) {
    const rootStyle = getComputedStyle(root);
    const schemes = rootStyle.colorScheme.split(/\s+/);
    const nativeDark = schemes.includes("dark")
      && (!schemes.includes("light") || preferredDark.matches);
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = rootStyle.backgroundColor;
    context.fillRect(0, 0, 1, 1);
    const transparentRoot = context.getImageData(0, 0, 1, 1).data[3] === 0;

    context.fillStyle = nativeDark ? "#121212" : "#ffffff";
    context.fillRect(0, 0, 1, 1);
    context.fillStyle = rootStyle.backgroundColor;
    context.fillRect(0, 0, 1, 1);
    if (document.body) {
      context.fillStyle = getComputedStyle(document.body).backgroundColor;
      context.fillRect(0, 0, 1, 1);
    }
    const channels = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((value) => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    const luminance = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    return { dark: luminance < 0.25, transparentRoot };
  }

  function refresh() {
    scheduled = undefined;
    const root = document.documentElement;
    if (!root) return;
    root.removeAttribute(activeAttribute);
    root.removeAttribute(backdropAttribute);
    if (!enabled) return;

    const { dark, transparentRoot } = pageColors(root);
    if (!dark) {
      root.setAttribute(activeAttribute, "");
      if (transparentRoot) root.setAttribute(backdropAttribute, "");
    }
  }

  function scheduleRefresh() {
    if (scheduled === undefined) scheduled = setTimeout(refresh, 100);
  }

  const themeObserver = new MutationObserver(scheduleRefresh);
  const structureObserver = new MutationObserver(observePage);

  function observePage() {
    const root = document.documentElement;
    const body = document.body;
    if (root !== observedRoot || body !== observedBody) {
      themeObserver.disconnect();
      if (root) themeObserver.observe(root, { attributes: true, attributeFilter: themeAttributes });
      if (body) themeObserver.observe(body, { attributes: true, attributeFilter: themeAttributes });
      structureObserver.disconnect();
      structureObserver.observe(document, { childList: true });
      if (root) structureObserver.observe(root, { childList: true });
      observedRoot = root;
      observedBody = body;
    }
    scheduleRefresh();
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.enabled) {
      enabled = changes.enabled.newValue ?? true;
      scheduleRefresh();
    }
  });

  chrome.storage.local.get({ enabled: true }).then((settings) => {
    enabled = settings.enabled;
    scheduleRefresh();
  }).catch((error) => {
    console.error("Everyday Dark Mode could not read its settings:", error);
  });

  document.addEventListener("DOMContentLoaded", scheduleRefresh, { once: true });
  window.addEventListener("load", scheduleRefresh, { once: true });
  preferredDark.addEventListener("change", scheduleRefresh);
  observePage();
})();
