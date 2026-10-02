# Proposal

## Why

Bruno collections support standalone JavaScript (`.js`) files that serve as shared script modules, which can be imported via Node.js `require()` in pre-request and post-response scripts (as documented in Bruno's official documentation under "Creating a JS File in Bruno"). However, in the current `bruno_plus` codebase, `.js` files residing inside collection directories are ignored during collection mounting, excluded from the sidebar navigation tree, cannot be created or managed from the collection UI, and do not open into the file editor outside of full collection file mode. Adding full support for `.js` script files aligns `bruno_plus` with upstream Bruno v4.x behavior and enables seamless script modularity across collections.

## What Changes

- **Backend Mount & Tree Building**: Update `defaultClassify` in `packages/bruno-electron` to classify `.js` files (`{ format: 'js', type: 'js' }`). Update `tree-builder.js` and pool worker `parse-file.js` to build JavaScript item nodes (`type: 'js'`) with raw script content.
- **File System & Watcher**: Add `.js` support to filesystem utilities (`isSupportedExtension`, `hasSameExtensions`, `hasJsExtension`) and ensure `collection-watcher.js` propagates live add/change/unlink events for `.js` files to the renderer.
- **IPC File Handlers**: Implement IPC handlers for creating (`renderer:new-file`), renaming (`renderer:rename-file`), and deleting (`renderer:delete-file`) standalone collection files.
- **Sidebar Integration**: Update `groupCollectionItems` and `walkChildren` in `flattenSidebarTree.js` and `sortItemsBySidebarOrder` so `.js` files appear alongside folders, requests, and apps in the collection hierarchy with standard file naming (`<name>.js`).
- **Tab & Editor Opening**: Enable `CollectionItemRow` click handling for file items (`type === 'js'`) to open or focus dedicated tabs, and update `RequestTabPanel` to render `FileEditor` whenever `item.type === 'js'` without requiring global file mode.
- **UI Script Creation & Management**: Add a "New JS File" context menu option on collection headers and folder rows, introducing a `NewScript` creation modal and corresponding Redux action `newFile`. Enable Clone, Copy, Rename, and Delete context actions on `.js` items.

## Capabilities

### New Capabilities
- `collections/js-script-files`: Defines scanning, rendering, editing, and lifecycle management of standalone `.js` script files within collections.

### Modified Capabilities
None.

## Impact

- **Backend Packages**: `packages/bruno-electron` (`src/utils/mount.js`, `src/services/mount/tree-builder.js`, `src/services/pool/jobs/parse-file.js`, `src/utils/filesystem.js`, `src/ipc/collection.js`, `src/app/collection-watcher.js`).
- **Frontend Packages**: `packages/bruno-app` (`src/utils/collections/index.js`, `src/utils/collections/flattenSidebarTree.js`, `src/components/Sidebar/Collections/SidebarRow/index.jsx`, `src/components/Sidebar/Collections/Collection/CollectionItem/CollectionItemRow/index.jsx`, `src/components/Sidebar/Collections/Collection/CollectionRow/index.jsx`, `src/components/RequestTabPanel/index.js`, `src/providers/ReduxStore/slices/collections/actions.js`, and `NewScript` modal component).
- **Packaging**: Once applied, re-running `npm run build:electron:win:portable` produces an updated standalone portable executable reflecting these capabilities.
