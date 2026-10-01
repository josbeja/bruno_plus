# Proposal: Hydrate Runner HTML Report and Support Optional Truncation

## Why

The recently implemented GUI runner HTML report export generates reports that lack complete request and response information (URL is blank, request headers/data are missing, response headers/data are empty, response time is 0). This happens because runner requests and responses are offloaded to SQLite (`runner_responses`) to preserve Redux memory, but the HTML export action previously read directly from the stripped Redux items. Additionally, exporting large response bodies can cause massive HTML files that crash or freeze web browsers, requiring an optional truncation mechanism.

## What Changes

- Modify `runner/gui-report-export` to hydrate full request and response payloads from the SQLite database in the Electron main process prior to report generation.
- Introduce an export options modal in the runner UI before file save, allowing users to toggle response body truncation and specify a maximum size limit (e.g., 1024 KB).
- Implement body truncation in the main export handler when truncation is enabled, appending an informative message indicating the original size.
- Include `collectionUid` and `requestUid` in the export payload sent from the renderer to ensure main process can query SQLite directly.
- Add a batch retrieval statement in `runner_responses.sql` to efficiently fetch all responses for a collection in a single query.

## Capabilities

### New Capabilities
<!-- None -->

### Modified Capabilities
- `runner/gui-report-export`: Modifies the HTML report content requirements to mandate complete request and response hydration from SQLite, adds an export configuration modal for truncation options, and defines truncation behavior for large response bodies.

## Impact

- **`packages/bruno-app`**:
  - New `ExportReportModal` component in `RunnerResults`.
  - Updated `exportHtmlReport` Redux action to accept export options and send `collectionUid` and `requestUid`.
- **`packages/bruno-electron`**:
  - Updated `exportHtmlReportHandler` to query SQLite, hydrate request/response objects, apply optional truncation, and handle fallbacks.
- **`packages/bruno-sqlite`**:
  - New statement `get_runner_responses_for_collection` in `statements/runner_responses.sql`.
