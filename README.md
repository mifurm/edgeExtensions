# Browser Extensions

A collection of independent Microsoft Edge extensions. Each extension lives in
its own folder under [extensions/](./extensions/) and can be installed separately
or alongside the others. No build step or dependency installation is required.

## Extensions

| Extension | Description | Folder to load in Edge |
| --- | --- | --- |
| [Weekday Social Blocker](./extensions/weekday-social-blocker/README.md) | Blocks social platforms Monday-Friday, 9 am-6 pm, in local time. | `extensions/weekday-social-blocker` |
| [Everyday Dark Mode](./extensions/dark-mode/README.md) | Darkens light pages with a persistent toolbar toggle. | `extensions/dark-mode` |

## Install

1. Open `edge://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select the individual extension's folder from
   the table above, not the repository root or the `extensions` folder.
3. Repeat for any other extensions you want to install.

If upgrading from the previous layout, remove the old installations and load
the new folders. Removing an extension clears its saved settings; reapply any
settings and site-access permissions after installation.

See each extension's README for behavior, permissions, customization and
browser checks. Keep the loaded folders in place.

## Tests

With Node.js 20.11 or newer and npm, run all extension tests from this folder:

```sh
npm test
```

Run one extension's tests from the root using its workspace name:

```sh
npm test --workspace=weekday-social-blocker
npm test --workspace=everyday-dark-mode
```

You can also run `npm test` inside an individual extension's folder.

## Adding an extension

1. Create `extensions/<extension-name>/` containing its own `manifest.json`,
   runtime files and README. Keep runtime assets inside that folder so it can
   be loaded independently.
2. Add a private `package.json` with a unique package name and a `test` script,
   along with focused tests. Root npm workspace commands automatically include
   folders matching `extensions/*`.
3. Add the extension to the table above with installation instructions.
