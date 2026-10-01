# Proposal

## Why

Bruno's desktop app can run collection tests and display results live, but there is no way to export or save those results as a shareable report. The HTML report generator already exists in `bruno-common` and powers the CLI's `--reporter-html` output, but the desktop GUI offers no access to it. Users must switch to the CLI just to get an exportable report. Bridging this gap is a low-effort, high-value improvement for bruno_plus.

## What Changes

- Add an **"Export HTML Report"** button to the runner results toolbar in the desktop app, visible after a run completes.
- Add an Electron IPC handler that invokes the existing `generateHtmlReport` function from `@usebruno/common/runner` and writes the result to a user-chosen file via a native Save dialog.
- Wire the renderer action to call the new IPC channel with the current runner results.

## Capabilities

### New Capabilities
- `runner/gui-report-export`: Ability to export collection runner results as an HTML report directly from the desktop GUI.

### Modified Capabilities
_(none — no existing spec-level behavior changes)_

## Impact

- **`packages/bruno-app`**: New button in `RunnerResults/index.jsx`, new Redux thunk action in `collections/actions.js`.
- **`packages/bruno-electron`**: New IPC handler in `ipc/network/index.js` (or a separate `ipc/reports.js`) that calls `generateHtmlReport` and uses Electron's `dialog.showSaveDialog`.
- **`packages/bruno-common`**: No changes — the generator is already exported and functional.
- **Dependencies**: None new — all required libraries already exist.
