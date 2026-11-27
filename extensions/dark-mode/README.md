# Everyday Dark Mode for Microsoft Edge

A separate extension from [Weekday Social Blocker](../weekday-social-blocker/README.md).
Automatically darkens light
pages at any time of day. Pages with a dark body/root background or a native
dark color scheme are left alone. Photos, videos, canvases and embedded frames
are counter-inverted to retain their colors.

## Install

1. Open `edge://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select **`extensions/dark-mode`** (this folder),
   not its parent.
3. Keep the folder in place. Refresh tabs that were already open when installed.
4. Pin **Everyday Dark Mode** to the toolbar. Click it to toggle darkening on or
   off across all tabs. The setting is saved between browser sessions.

Both extensions can be installed together. No build step, dependencies,
account, telemetry or network service is required. The extension requests
access to pages so it can adjust their appearance; its only saved data is the
on/off setting.

## Coverage and limitations

- Works on ordinary web pages and frames, including newly opened tabs. Allow
  site access in extension details if Edge asks. Enable **Allow in InPrivate**
  separately if desired.
- Browsers do not allow extensions to modify `edge://` pages, extension stores,
  built-in PDF viewers, or other extensions' pages. For local files, enable
  **Allow access to file URLs** in the extension's details.
- Uses color inversion rather than rewriting every site's styles. Background
  images, custom graphics, media with existing filters, and complex layouts
  may look different. Root filters can affect fixed-position elements.
  Dark sections inside otherwise light pages are inverted with the rest of the
  page. Dark-background detection checks the body and root, not every widget.
- Watches root/body theme changes and follows OS color-scheme changes. A short
  flash of the original theme may appear during loading. Disable with the
  toolbar button if a particular site looks wrong; the toggle is global.

## Tests

Run `npm test` in this folder with Node.js 20.11 or newer, or
`npm test --workspace=everyday-dark-mode` from the repository root, for toolbar
persistence and failure-handling tests.

For browser checks, open [test/fixture.html](./test/fixture.html) without
installing the extension. It loads the real content script and CSS with a mock
settings API. Verify light-page darkening, media colors, the native-dark-theme
button and the enable/disable buttons. This fixture does not test Edge's
extension installation or permissions.
