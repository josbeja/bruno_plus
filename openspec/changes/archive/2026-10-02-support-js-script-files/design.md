# Design

## Context

See proposal.md - Why.
In upstream Bruno v4.2.1, standalone JavaScript files inside collections are recognized as `type: 'js'`. The frontend already contains `FileEditor` with CodeMirror JavaScript mode and save actions. The backend contains worker parsing infrastructure and IPC channels. This design bridges the missing connections across Electron backend services and React frontend components.

## Goals / Non-Goals

**Goals:**
- Classify and mount `.js` files in collections without parsing them as HTTP/GraphQL requests.
- Integrate `.js` files into the sidebar virtual list hierarchy under collections and subfolders with appropriate filename styling (`<name>.js`).
- Open `.js` files directly in tabs using `FileEditor` when clicked in the sidebar.
- Persist script changes to disk on save and propagate disk modifications via `collection-watcher`.
- Provide "New JS File" creation UI in collection and folder context menus with a dedicated `NewScript` modal dialog.
- Provide Clone, Copy, Rename, and Delete context actions for script items.

**Non-Goals:**
- Executing standalone `.js` scripts directly as HTTP requests or runner suites (they are meant to be imported via `require()` inside pre-request/post-response hooks).
- Supporting file formats beyond `.js` (e.g. `.ts`, `.py`, `.json` as freeform files) in this change.

## Decisions

### Decision 1: Node classification and worker representation
- **Choice**: In `packages/bruno-electron/src/utils/mount.js` (`defaultClassify`), detect `ext === 'js'` and return `{ format: 'js', type: 'js' }`. In `packages/bruno-electron/src/services/pool/jobs/parse-file.js`, if `type === 'js'`, immediately return `{ type: 'js', seq: 1, raw: content }`.
- **Rationale**: Aligns directly with upstream Bruno v4.2.1 architecture and avoids running request parser or redaction on plain script files.
- **Alternatives considered**: Treating `.js` files as custom request types. Rejected because scripts lack request URLs, headers, and HTTP methods.

### Decision 2: Tree building and node structure
- **Choice**: In `packages/bruno-electron/src/services/mount/tree-builder.js`, expand `REQUEST_EXT_RE` to `/\.(bru|yml|yaml|js)$/i` and introduce `buildJsNode(absolutePath, basename, entry, uidOverrides, uidFor)` which assigns `type: 'js'`, `raw: entry.raw`, and `filename: basename`. In `buildTree`, switch on `entry.data?.type === 'js' ? buildJsNode : buildRequestNode`.
- **Rationale**: Keeps the tree building deterministic while giving scripts clean node structures without extraneous request metadata.

### Decision 3: IPC handlers for file operations
- **Choice**: Implement `renderer:new-file`, `renderer:rename-file`, and `renderer:delete-file` in `packages/bruno-electron/src/ipc/collection.js`, using safe path validation (`validatePathIsInsideCollection`) and unique file creation utilities from `filesystem.js`.
- **Rationale**: Allows standard CRUD operations from the frontend while enforcing security boundaries.

### Decision 4: Sidebar virtualization integration
- **Choice**: In `packages/bruno-app/src/utils/collections/flattenSidebarTree.js`, expand `groupCollectionItems` to collect `files` using `isItemAFile = (item) => ['js', 'json'].includes(item?.type)`. In `walkChildren`, emit rows with `kind: 'file'`. In `SidebarRow/index.jsx`, resolve `kind === 'file'` to the item and render `CollectionItemRow`.
- **Rationale**: Virtual list maintains high performance without skipping script files.

### Decision 5: Tab opening and editor rendering
- **Choice**: In `CollectionItemRow/index.jsx`, when an item satisfies `isItemAFile(item)`, clicking it dispatches `addTab({ uid: item.uid, collectionUid, type: item.type, pathname: item.pathname })`. In `RequestTabPanel/index.js`, update the condition to `if (['js', 'json'].includes(item?.type) || collection.fileMode)` to render `<FileEditor item={item} collection={collection} />`.
- **Rationale**: Reuses the fully featured CodeMirror JavaScript editor already present in `bruno-app`.

### Decision 6: UI script creation workflow
- **Choice**: Add `New JS File` menu option in `CollectionRow` and `CollectionItemRow` (for folders) that opens a `NewScript` modal. The modal validates the filename, appends `.js`, and dispatches `newFile` which invokes `renderer:new-file`.
- **Rationale**: Matches the official Bruno workflow and design patterns established by `NewRequest` and `NewFolder`.

## Risks / Trade-offs

- **[Risk] Existing collections with non-script .js files in directories (e.g. `node_modules` or `.git`)**:
  → *Mitigation*: Mount scanner already excludes `DENY_DIRS` (`node_modules`, `.git`, `.bruno`). Only files within collection root/folders are scanned.
- **[Risk] File name collisions during creation or renaming**:
  → *Mitigation*: Enforce `writeFileUnique` and `getUniqueRenamePath` to prevent overwriting existing files.
- **[Risk] Concurrent edits outside Bruno**:
  → *Mitigation*: `collection-watcher` emits update events to refresh collection tree and active drafts.
