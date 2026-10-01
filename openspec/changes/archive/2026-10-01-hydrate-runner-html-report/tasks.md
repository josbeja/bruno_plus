# Tasks: Hydrate Runner HTML Report and Support Optional Truncation

## 1. SQLite Data Access

- [x] 1.1 Add `get_runner_responses_for_collection` query in `packages/bruno-sqlite/statements/runner_responses.sql` to select `request_uid`, `request`, and `response` by `collection_uid`, rebuild SQLite statements, and verify query compiles successfully.

## 2. Electron Main Process Hydration & Truncation

- [x] 2.1 Implement SQLite hydration in `exportHtmlReportHandler` (`packages/bruno-electron/src/ipc/network/index.js`) to fetch stored responses for `collectionUid` and populate `request` (method, url, headers, data) and `response` (status, statusText, headers, data, responseTime) for each result by matching `requestUid`. Verify with unit tests.
- [x] 2.2 Add truncation logic in `exportHtmlReportHandler` to truncate `response.data` when `truncateLargeResponses` is true and body size exceeds `maxResponseSizeKb`, appending a truncation indicator notice with the original size. Verify with unit tests.
- [x] 2.3 Update unit tests in `packages/bruno-electron/tests/network/export-html-report.spec.js` covering SQLite hydration, truncation applied, truncation disabled, and fallback behavior when SQLite records are absent. Verify tests pass with `npm test`.

## 3. UI Export Options Modal & Action Integration

- [x] 3.1 Create `ExportReportModal` component in `packages/bruno-app/src/components/RunnerResults/ExportReportModal/index.jsx` providing a toggle for truncating large responses and a numeric input for maximum body size in KB (defaulting to enabled and 1024 KB).
- [x] 3.2 Update `packages/bruno-app/src/components/RunnerResults/index.jsx` to trigger `ExportReportModal` on clicking "Export HTML Report" instead of immediately opening save dialog, and dispatch `exportHtmlReport` upon modal confirmation.
- [x] 3.3 Update `exportHtmlReport` in `packages/bruno-app/src/providers/ReduxStore/slices/collections/actions.js` to accept `options`, preserve `requestUid` on each result item, and pass `collectionUid`, `runnerResults`, and `options` to the `renderer:export-html-report` IPC handler.

## 4. Verification

- [x] 4.1 Run unit test suites in `packages/bruno-electron` to ensure all export report and network IPC tests pass without regression.
- [x] 4.2 [Manual] Execute a collection run containing multiple HTTP requests in the Bruno GUI desktop app, export the HTML report with truncation enabled and disabled, and open the exported report in a web browser to verify that request details (method, URL, headers, body) and response details (status, headers, body, timing) render completely.
