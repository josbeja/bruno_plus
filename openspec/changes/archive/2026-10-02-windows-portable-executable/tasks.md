# Tasks

## 1. Electron Builder Configuration

- [x] 1.1 Add `portable` target configuration to `packages/bruno-electron/electron-builder-config.js` including `artifactName: '${name}_${version}_${arch}_portable.${ext}'` and `requestExecutionLevel: 'user'`, and verify configuration export syntax
- [x] 1.2 Add `dist:win:portable` script to `packages/bruno-electron/package.json` to invoke electron-builder with portable target, and verify JSON syntax

## 2. Cross-Platform Build Script Enhancement

- [x] 2.1 Update `scripts/build-electron.js` to accept CLI arguments for target (`portable`, `nsis`) and architecture (`x64`), and verify argument parsing via Node invocation
- [x] 2.2 Add automatic verification to `scripts/build-electron.js` to ensure `packages/bruno-app/dist` exists before copying, triggering `npm run build:web` if missing, and verify directory check
- [x] 2.3 Update root `package.json` to replace bash `./scripts/build-electron.sh win` with cross-platform `node ./scripts/build-electron.js win` and add `build:electron:win:portable`, verifying with `npm run`

## 3. Build Execution & Verification

- [x] 3.1 Run `npm run build:electron:win:portable` and verify that the standalone executable `packages/bruno-electron/out/bruno_2.0.0_x64_portable.exe` is successfully generated
- [x] 3.2 (Manual Task) Launch the generated `bruno_2.0.0_x64_portable.exe` to verify that it runs directly without an installer wizard and preserves user data in `%APPDATA%\bruno`
