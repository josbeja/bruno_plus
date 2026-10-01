# Proposal

## Why

Bruno's open-source edition currently lacks data-driven testing. Postman and other tools offer this as a premium feature. Adding parameterized collection runs using CSV or JSON data files enables users to test APIs against multiple datasets without writing scripts. This is a core differentiator for bruno_plus.

## What Changes

- Add a file picker in RunConfigurationPanel for CSV/JSON data files
- Parse CSV/JSON files into rows of key-value pairs
- Wrap the existing runner execution loop in an outer iteration loop (one iteration per data row)
- Inject each row's data as runtime variables available in the request
- Group runner results by iteration index
- Update runner UI to show iteration tabs and grouping
- Extend the CLI with a `--data-file` option

## Capabilities

### New Capabilities
- `runner/data-driven-testing`: Parameterized runner allowing CSV/JSON driven iterations.

### Modified Capabilities
None

## Impact

Touches `bruno-app` (UI), `bruno-electron` (IPC runner), `bruno-common` (types), and `bruno-cli` (CLI option).
