# Proposal

## Why

The Windows portable still exports a Runner report, but the report can omit HTTP details restored by `hydrate-runner-html-report`. Bruno now stores these details in its file store, while the desktop exporter still queries the previous SQLite schema.

## What Changes

- Restore the method, complete URL, headers, bodies, response status, and response time for each stored exchange in the desktop HTML report.
- Keep the export modal's response-body truncation independent of Bruno's configurable preview limit. Export the full response body when the export option is off, including responses that are download-only in the preview.
- Continue to use Bruno's shared HTML generator and cover the export and preview paths with regression checks. Verify the finished flow in a rebuilt Windows x64 portable.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `runner/gui-report-export` clarifies that exports include HTTP details recovered from the current Runner store and that the export limit governs the report independently of the preview setting.

## Impact

The repair affects desktop export in Electron, Runner exchange reads, and export regression tests. Bruno's existing file store, preview behavior, CLI reporter, and shared HTML template remain the baseline for compatibility checks.
