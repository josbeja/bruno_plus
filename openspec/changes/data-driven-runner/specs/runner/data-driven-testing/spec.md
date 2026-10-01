# Spec Delta

## Purpose

Enables data-driven testing by allowing users to run collections across multiple datasets loaded from CSV or JSON files.

## ADDED Requirements

### Requirement: REQ-1 Data file selection
The system SHALL allow users to select a CSV or JSON file from the runner configuration panel.

#### Scenario: User selects a file in runner config
- **WHEN** user opens the Run Configuration Panel
- **THEN** an option to select a data file is present and accepts .csv and .json files

### Requirement: REQ-2 CSV file parsing
The system SHALL parse CSV files using the first row as headers to define variable names.

#### Scenario: Parsing valid CSV file
- **WHEN** a CSV file with headers is loaded
- **THEN** it is parsed into iterations where each row's values map to the header names

### Requirement: REQ-3 JSON file parsing
The system SHALL parse JSON files that are structured as an array of objects, treating each object as one iteration.

#### Scenario: Parsing valid JSON file
- **WHEN** a JSON file containing an array of objects is loaded
- **THEN** each object is parsed as a distinct iteration

### Requirement: REQ-4 Iteration execution
The system SHALL execute the collection once per data row (iteration), injecting row values as runtime variables available to the requests.

#### Scenario: Running collection with data
- **WHEN** a collection is run with a data file containing N rows
- **THEN** the entire collection is executed N times, once for each row with its specific data

### Requirement: REQ-5 Variable override precedence
Variables from the data file SHALL override environment variables of the same name for the duration of that iteration.

#### Scenario: Data variable matches environment variable
- **WHEN** an environment variable and a data file column share the same name
- **THEN** the request uses the value from the data file for that iteration

### Requirement: REQ-6 Iteration results grouping
The system SHALL display runner results grouped by iteration index in the UI.

#### Scenario: Viewing runner results
- **WHEN** a data-driven run completes
- **THEN** the UI shows results grouped by iteration with clear iteration indices

### Requirement: REQ-7 Iteration and overall summary
The system SHALL display a summary of results per iteration as well as an overall summary for the entire run.

#### Scenario: Viewing run summaries
- **WHEN** a data-driven run completes
- **THEN** both iteration-specific summaries and a global run summary are displayed

### Requirement: REQ-8 CLI support for data files
The CLI SHALL support a `--data-file <path>` option to load data for parameterized runs.

#### Scenario: Running collection via CLI with data
- **WHEN** the user runs `bruno run --data-file data.csv`
- **THEN** the CLI executes the data-driven run using the specified file

### Requirement: REQ-9 Empty or invalid file handling
The system SHALL reject empty data files or files with no valid rows and display a clear error message.

#### Scenario: Loading an empty file
- **WHEN** the user attempts to load an empty CSV or JSON file
- **THEN** the run is prevented and a clear error is shown

### Requirement: REQ-10 File format auto-detection
The system SHALL auto-detect the data file format based on its extension (.csv or .json).

#### Scenario: Loading files with extensions
- **WHEN** a file with a .csv or .json extension is provided
- **THEN** the system parses it correctly without requiring manual format selection
