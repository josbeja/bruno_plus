# Design: Hydrate Runner HTML Report and Support Optional Truncation

## Context

Bruno offloads runner execution payloads (request and response) into a local SQLite database (`runner_responses`) to prevent Redux store bloat and UI freezing. In the renderer process, Redux only stores `requestUid`, `status`, and minimal status text.

When the GUI report exporter was introduced in `2e0d1b565`, `exportHtmlReport` read directly from the stripped Redux items, causing exported HTML reports to lack request method, URL, headers, body, response headers, response body, and response time.

See `proposal.md` for background and problem motivation.

## Goals / Non-Goals

**Goals:**
- Hydrate runner results with complete request and response data from SQLite before generating HTML reports.
- Support optional response body truncation with user-configurable size threshold.
- Provide a clean export options modal in the UI before opening the native save dialog.
- Perform hydration in the Electron main process to avoid IPC bandwidth exhaustion and renderer freezing.

**Non-Goals:**
- Modifying the existing `@usebruno/common/runner` report template layout.
- Storing full request/response bodies in Redux (the SQLite offloading architecture remains intact).
- Adding truncation options to CLI runner reports (CLI already has `--reporter-skip-body`).

## Decisions

### Decision 1: Hydrate in Electron Main Process
- **Approach**: Perform hydration inside `exportHtmlReportHandler` in `packages/bruno-electron/src/ipc/network/index.js`. The renderer passes `collectionUid`, `runnerResults` (with `requestUid` preserved per item), and export options (`truncateResponses`, `maxResponseSizeKb`).
- **Rationale**: The main process has direct, in-process access to SQLite via `getStatements()`. Reading and hydrating directly in the main process avoids serializing megabytes of data through IPC from main to renderer and back to main.
- **Alternatives Considered**:
  - *Hydrate in Renderer Redux Thunk*: Rejected because fetching all payloads into React/Redux memory causes high memory overhead, IPC bottlenecks, and UI freezes on large collections.

### Decision 2: Batch SQLite Retrieval for Collection Responses
- **Approach**: Add a new statement in `packages/bruno-sqlite/statements/runner_responses.sql`:
  ```sql
  -- name: get_runner_responses_for_collection :many
  SELECT request_uid, request, response FROM runner_responses WHERE collection_uid = @collection_uid;
  ```
  And compile statements so it is accessible via `getStatements().execute('get_runner_responses_for_collection', { collection_uid })`.
- **Rationale**: A single query retrieves all requests and responses for the collection in a single database round-trip, which can then be mapped by `request_uid` in $O(1)$ time per runner item.
- **Alternatives Considered**:
  - Querying `get_runner_response` item by item in a loop. Rejected due to unnecessary sequential query overhead.

### Decision 3: Export Options Modal in the UI
- **Approach**: Introduce `ExportReportModal` in `packages/bruno-app/src/components/RunnerResults/ExportReportModal/index.jsx`.
  - When the user clicks "Export HTML Report", the modal opens.
  - The modal provides:
    - Checkbox: "Truncate large response bodies" (default: checked).
    - Number Input: "Maximum response body size (KB)" (default: 1024 KB, disabled if toggle is unchecked).
    - Buttons: "Cancel" and "Export".
  - On confirm, the modal closes and calls `exportHtmlReport(collectionUid, { truncateLargeResponses, maxResponseSizeKb })`.
- **Rationale**: Gives users explicit control per export without requiring navigation to global preferences.
- **Alternatives Considered**:
  - Global settings in Preferences: Less convenient when a user wants full data for one run and truncated data for another.

### Decision 4: Truncation Format and Fallback
- **Approach**: If truncation is enabled and `response.data` (as string or formatted JSON) exceeds the threshold in bytes:
  - Truncate the string to `maxResponseSizeBytes`.
  - Append: `\n\n... [Response body truncated - showing first ${sizeKb} KB of ${totalKb} KB]`.
  - If a request is missing from SQLite (e.g., in unit tests or cancelled runs), safely fall back to the existing `result.request` and `result.response` values.

## Risks / Trade-offs

- **[Risk] High memory usage during very large HTML string generation** → Mitigation: Truncation is enabled by default at 1024 KB per body, preventing multi-megabyte payloads from blowing up the HTML report file.
- **[Risk] Multiple iterations sharing or overwriting runner responses** → Mitigation: Each runner item has a distinct `requestUid` generated per execution step; hydration matches strictly on `request_uid`.
- **[Risk] Backward compatibility / fallback if SQLite row is missing** → Mitigation: Hydration uses nullish coalescing to fall back to whatever in-memory properties exist on the runner item.
