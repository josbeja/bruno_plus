# Design

## Context

The HTML report generator already exists and is fully functional at `packages/bruno-common/src/runner/reports/html/generate-report.ts`. It is exported via `@usebruno/common/runner` and used by the CLI reporter at `packages/bruno-cli/src/reporters/html.js`. The desktop app currently displays runner results live but provides no export functionality. See proposal.md for motivation.

The runner result state lives in Redux at `collection.runnerResult` with shape `{ info: { status, collectionUid, folderUid, cancelTokenUid, runCompletionTime }, items: [...] }`. Each item has `uid`, `status`, `responseReceived`, `testResults`, `assertionResults`, `preRequestTestResults`, `postResponseTestResults`. This state needs to be transformed into the `T_RunnerResults[]` shape expected by `generateHtmlReport`.

## Goals / Non-Goals

**Goals:**
- Allow users to export runner results as HTML from the desktop app with a single click
- Reuse the existing `generateHtmlReport` function — no new report template
- Keep the data flow simple: renderer collects results → IPC → main process generates HTML → save dialog → write file

**Non-Goals:**
- Custom report templates or report customization options
- PDF export (HTML can be printed to PDF from the browser)
- JUnit or JSON export from the GUI (can be added later with the same pattern)
- Automatic report generation at end of run

## Decisions

### Decision 1: Generate report in the main process (Electron)

**Choice**: New IPC handler `renderer:export-html-report` in `packages/bruno-electron/src/ipc/network/index.js`.

**Why**: `generateHtmlReport` is a TypeScript module from `@usebruno/common`. The main process already imports from `@usebruno/common/runner` (see `getRunnerSummary` usage). The main process also has direct access to `dialog.showSaveDialog` and `fs.writeFileSync` — the renderer cannot write to arbitrary paths.

**Alternative considered**: Generate in renderer, send HTML string via IPC for saving. Rejected because the HTML string can be several MB for large runs, and it would require two IPC round-trips instead of one.

### Decision 2: Transform runner state in the renderer before sending

**Choice**: Transform `collection.runnerResult.items` into the `T_RunnerResults[]` shape in the renderer action (thunk), then send the transformed data via IPC.

**Why**: The renderer already has all the result data in Redux state. The CLI's `reporters/html.js` (lines 6-18) shows the exact transformation needed — wrap results in `[{ iterationIndex: 0, results, summary }]`. The `getRunnerSummary` utility from `@usebruno/common/runner` computes the summary from a flat results array.

**Alternative considered**: Send raw Redux state to main process and transform there. Rejected because it would couple the main process to Redux state shape and increase IPC payload size with unnecessary fields.

### Decision 3: Button placement in toolbar alongside Run Again / Reset

**Choice**: Add the export button to the `runner-actions` div in `RunnerResults/index.jsx` (line ~348-376), visible only when `runnerInfo.status === 'ended'`.

**Why**: This is the natural location — users see results and can immediately export. The toolbar already has `Run Again` and `Reset` in this state. Adding a third button follows the existing pattern.

### Decision 4: Use `dialog.showSaveDialog` for file path selection

**Choice**: Call `dialog.showSaveDialog` from the main process IPC handler, not from the renderer.

**Why**: The main process has direct access to `electron.dialog`. The renderer's `window.ipcRenderer.invoke` already supports awaiting results from the main process. This keeps all filesystem operations in the main process.

## Risks / Trade-offs

- **Large result sets**: For runs with hundreds of requests, the JSON payload sent via IPC could be several MB. The `generateHtmlReport` function already handles this (the CLI uses it for large runs). Mitigation: same approach the CLI uses — transform and pass in one call.
- **Report format locked to existing template**: No customization options. Acceptable for initial implementation; the template already produces a professional report with embedded CSS and interactive features.
