# Tasks

## 1. Backend Mount, Parser & Filesystem Support (`bruno-electron`)

- [x] 1.1 Update `defaultClassify` in `packages/bruno-electron/src/utils/mount.js` to recognize `.js` files as `{ format: 'js', type: 'js' }` and verify classification returns `{ format: 'js', type: 'js' }`.
- [x] 1.2 Update `packages/bruno-electron/src/services/pool/jobs/parse-file.js` to return `{ type: 'js', seq: 1, raw: content }` when `type === 'js'` and verify worker parsing does not invoke bru/yml parsers.
- [x] 1.3 Update `packages/bruno-electron/src/services/mount/tree-builder.js` to include `js` in `REQUEST_EXT_RE`, implement `buildJsNode`, and select `buildJsNode` in `buildTree` when `entry.data?.type === 'js'`. Verify tree building output includes `.js` nodes.
- [x] 1.4 Add `.js` to `SUPPORTED_FILE_EXTENSIONS` and implement `isSupportedExtension`, `hasSameExtensions`, and `hasJsExtension` in `packages/bruno-electron/src/utils/filesystem.js`. Verify with unit test or verification script.

## 2. Electron IPC & File Watcher Integration (`bruno-electron`)

- [x] 2.1 Implement `renderer:new-file`, `renderer:rename-file`, and `renderer:delete-file` IPC handlers in `packages/bruno-electron/src/ipc/collection.js` with path boundary validation. Verify handlers register and reject paths outside collections.
- [x] 2.2 Update `packages/bruno-electron/src/app/collection-watcher.js` to check `hasJsExtension(pathname)` on add, change, and unlink and notify renderer via `main:collection-tree-updated`. Verify watcher handles `.js` events.

## 3. Frontend Sidebar & Tree Virtualization (`bruno-app`)

- [x] 3.1 Update `packages/bruno-app/src/utils/collections/index.js` to define `isItemAFile` for `['js', 'json']` and include files in `sortItemsBySidebarOrder`. Verify function returns true for `{ type: 'js' }`.
- [x] 3.2 Update `packages/bruno-app/src/utils/collections/flattenSidebarTree.js` to collect files in `groupCollectionItems`, emit rows with `kind: 'file'` in `walkChildren`, and index them in `buildIndexes`. Verify sidebar tree flattening includes file rows.
- [x] 3.3 Update `packages/bruno-app/src/components/Sidebar/Collections/SidebarRow/index.jsx` to resolve `kind === 'file'` to `CollectionItemRow`. Verify component maps file rows.
- [x] 3.4 Update `packages/bruno-app/src/components/Sidebar/Collections/Collection/CollectionItem/CollectionItemRow/index.jsx` to display `{item.name}.{item.type}` and handle click to open a tab with `type: item.type` when `isItemAFile(item)`. Verify tab dispatch behavior.

## 4. Tab Panel Editor & Script Creation UI (`bruno-app`)

- [x] 4.1 Update `packages/bruno-app/src/components/RequestTabPanel/index.js` to render `<FileEditor />` when `['js', 'json'].includes(item?.type) || collection.fileMode`. Verify tab panel renders `FileEditor` for `.js` tabs without requiring collection file mode.
- [x] 4.2 Add `newFile` action in `packages/bruno-app/src/providers/ReduxStore/slices/collections/actions.js` to invoke `renderer:new-file`. Verify action dispatches IPC.
- [x] 4.3 Implement `NewScript` modal component in `packages/bruno-app/src/components/Sidebar/NewScript/index.jsx` and hook "New JS File" into context menus in `CollectionRow` and `CollectionItemRow` (for folders). Verify menu triggers modal.
- [x] 4.4 Add Clone, Copy, Rename, and Delete context menu actions for `.js` items in `CollectionItemRow`. Verify actions hook into IPCs.

## 5. Packaging & Verification

- [x] 5.1 Build the web application and portable Windows executable (`npm run build:electron:win:portable`) and verify `bruno_2.0.0_x64_portable.exe` is generated in `packages/bruno-electron/out`.
- [x] 5.2 [Manual Task] Launch the generated portable executable with a collection containing `.js` scripts and verify: (a) `.js` files appear in the sidebar, (b) clicking opens the JavaScript code editor, (c) saving persists changes to disk, and (d) creating a new script via "New JS File" creates the file on disk.
