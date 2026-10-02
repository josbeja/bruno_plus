# Capability: Collections JavaScript Script Files

## Purpose

Enables the discovery, sidebar display, code editing, and lifecycle management of standalone JavaScript (`.js`) script files inside Bruno collections for modular scripting and code sharing.

## Requirements

### Requirement: JavaScript file mounting and classification
The collection filesystem scanner SHALL detect `.js` files located in collection directories and classify them as JavaScript file items (`format: 'js'`, `type: 'js'`), extracting their raw file contents.

#### Scenario: Scanning a collection containing JavaScript files
- **WHEN** a collection containing `.js` files in the root or in subfolders is mounted
- **THEN** the scanner parses and populates the collection state with file nodes having `type: 'js'` and their UTF-8 script content

### Requirement: Collection tree representation of JavaScript files
The sidebar navigation tree SHALL include JavaScript script file nodes within their respective folder or collection hierarchy and display their filename with extension (`<name>.js`).

#### Scenario: Displaying scripts in the sidebar
- **WHEN** a collection containing `.js` files is rendered in the sidebar
- **THEN** the `.js` files appear alongside requests and subfolders with their full filename and without an HTTP method badge

### Requirement: Viewing and editing JavaScript files in tab panel
Clicking a JavaScript file item in the sidebar SHALL open or focus a dedicated editor tab that renders the code editor in JavaScript syntax mode.

#### Scenario: Opening a JavaScript file tab
- **WHEN** the user clicks on a `.js` file item in the sidebar
- **THEN** an editor tab opens displaying the file's JavaScript contents with syntax highlighting and line numbers

### Requirement: File persistence on disk
Changes made to an open JavaScript file SHALL be persisted to the original file path on disk when the user saves the tab (via shortcut or save button).

#### Scenario: Saving edits to a JavaScript file
- **WHEN** the user modifies the script in the editor and triggers the save action
- **THEN** the updated content is written to disk at the file's absolute pathname and the tab's draft status clears

### Requirement: File creation via user interface
The collection and folder context menus SHALL provide a "New JS File" action that displays a creation modal allowing users to enter a script name and generate a new `.js` file on disk.

#### Scenario: Creating a new script in a collection or folder
- **WHEN** the user selects "New JS File" from the collection or folder menu, enters a script name (e.g. `utils`), and confirms
- **THEN** a new file named `utils.js` is created on disk, added to the collection tree, and immediately visible in the sidebar

### Requirement: File lifecycle management actions
JavaScript file items in the sidebar SHALL support context menu actions for Cloning, Copying, Renaming, and Deleting.

#### Scenario: Renaming and deleting a JavaScript file
- **WHEN** the user renames or deletes a `.js` file item from the context menu
- **THEN** the corresponding filesystem operation is executed on disk and the sidebar tree updates accordingly
