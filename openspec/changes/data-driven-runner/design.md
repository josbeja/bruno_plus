# Design

## Context
See proposal.md for motivation and what will change. We need to introduce an outer iteration loop for running a collection against multiple sets of variables.

## Goals / Non-Goals

**Goals:**
- Implement robust parsing for CSV and JSON data files.
- Enable parameterized runs of collections with data files.
- Ensure row data variables take precedence over environment variables.
- Maintain existing runner execution logic while wrapping it in an iteration loop.

**Non-Goals:**
- Supporting arbitrary formats beyond JSON and CSV.
- Parallel execution of iterations (they will be executed sequentially).

## Decisions

### 1. Data File Parsing
- **Decision**: We will use built-in `JSON.parse` for JSON files. For CSV, we will integrate a robust CSV parser like `csv-parse` or `papaparse` in `bruno-common` to parse CSVs into arrays of objects (with headers forming the keys).
- **Alternatives Considered**: Writing a custom regex-based CSV parser, but it is error-prone with quoted values and escape characters.

### 2. Execution Flow & IPC Changes
- **Decision**: The `renderer:run-collection-folder` IPC handler in `bruno-electron/src/ipc/network/index.js` will accept a new `dataFile` parameter. Inside, we will add an outer loop that iterates over each row of the parsed data.
- **Alternatives Considered**: Handling iterations purely on the renderer side (bruno-app) and firing the IPC handler multiple times. This was rejected because the IPC runner already handles the entire sequential folder run efficiently; pushing this to the main process minimizes IPC overhead.

### 3. Variable Injection
- **Decision**: For each iteration, the row's key-value pairs will be merged with the `envVars` context before requests are executed. The row values will be merged last so they override any existing `envVars` matching the same keys.

### 4. Redux State and UI Changes
- **Decision**: The `runnerResult` state in `collections/index.js` will be updated to store results keyed or grouped by iteration index. The `RunConfigurationPanel` will add a file picker for the `dataFile`. The `RunnerResults` component will introduce iteration selector tabs/dropdowns to view results per iteration.
- **Alternatives Considered**: A flat list of results in Redux state. Rejected because it would make aggregating results and summaries per iteration difficult.

### 5. CLI Integration
- **Decision**: `packages/bruno-cli/src/commands/run.js` will add a `--data-file` option using `yargs`, which will load and parse the file before starting the CLI runner loop similarly to the electron IPC approach.

## Risks / Trade-offs

- **Risk: Memory limits with large data files**
  - **Mitigation**: Warn users or fail gracefully if the parsed array exceeds a sane iteration limit (e.g., > 10,000 rows).
- **Risk: Complex UI state in RunnerResults**
  - **Mitigation**: Ensure Redux cleanly separates results per iteration and only renders the active iteration's detailed view to avoid DOM bloat.
