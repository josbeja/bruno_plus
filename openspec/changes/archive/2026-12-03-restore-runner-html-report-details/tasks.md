# Tasks

## 1. Runner exchange storage and preview compatibility

- [x] 1.1 Share the current exchange read and decoding path between preview and export. Verify with tests covering inline and disk-backed data and an exchange with no stored body.
- [x] 1.2 Keep the existing preview limit and download-only path. Run the Runner exchange, SQLite IPC, and preview hook tests with responses below and above the preview limit.

## 2. Desktop HTML export

- [x] 2.1 Hydrate desktop results by execution request UID and remove the obsolete export query. Exercise the current SQLite schema and file store in a regression test that asserts the rendered HTML contains the correct URL with query parameters, request and response headers and bodies, response status and timing, and test results. Verify that results without stored exchanges retain their available status and diagnostics.
- [x] 2.2 Apply the modal's export setting before HTML generation. Verify the 1024 KB default, an explicit lower threshold with a truncation notice and original size, valid multibyte text at the cutoff, and a full body with the option off for a response that exceeds the preview limit.
- [x] 2.3 Run the shared HTML template and CLI HTML reporter tests. Check that CLI version metadata and duration calculated from start and completion times still match their expected output.

## 3. Windows portable integration

- [x] 3.1 Build the Windows x64 portable with `npm run build:electron:win:portable` and verify the new `.exe` is produced in the Electron output directory.
- [x] 3.2 [Manual on Windows] In the rebuilt portable, run a collection with a known URL, headers, request body, response body, and test results. Export with truncation enabled and disabled. Open each HTML and check the complete URL, headers, request body, response status, response time, and tests. Confirm the expected truncation note and original size in one report and the complete response body in the other. Verify the Runner still offers download-only preview above its own limit.
