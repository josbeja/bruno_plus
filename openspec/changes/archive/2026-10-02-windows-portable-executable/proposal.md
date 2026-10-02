# Proposal

## Why

Currently, Bruno's build pipeline on Windows relies on bash scripts (`./scripts/build-electron.sh`), which fail when executed in native Windows environments such as PowerShell or CMD. Furthermore, the Electron packaging configuration only targets an NSIS installer (`nsis`) for both `x64` and `arm64` by default, without support for a standalone Windows portable executable (`portable`). Developers and users need a way to generate and run a portable Windows binary (`.exe`) without installation or administrator privileges, while preserving user settings, collections, and SQLite databases in the standard `%APPDATA%\bruno` location.

## What Changes

- Add Windows `portable` target configuration to `packages/bruno-electron/electron-builder-config.js` with consistent artifact naming (`${name}_${version}_${arch}_portable.${ext}`).
- Configure the portable distribution in Standard Portable mode, preserving user application data in `%APPDATA%\bruno`.
- Enhance `scripts/build-electron.js` to accept target arguments (e.g., `portable`, `nsis`), respect architecture constraints (such as `--x64` for faster local builds), and verify or trigger the frontend build (`packages/bruno-app/dist`) before packaging.
- Replace bash-dependent Windows npm scripts in root `package.json` and `packages/bruno-electron/package.json` with cross-platform Node.js scripts, adding dedicated commands such as `build:electron:win:portable`.

## Capabilities

### New Capabilities
- `packaging/windows-portable`: Generation and runtime behavior of the standalone Windows portable executable without installation, including artifact naming and standard userData persistence.

### Modified Capabilities
<!-- None: No existing behavioral specs are being modified. -->

## Impact

- **Build scripts**: `scripts/build-electron.js` will support CLI arguments and pre-build validation.
- **Packaging configuration**: `packages/bruno-electron/electron-builder-config.js` will declare the `portable` target.
- **NPM scripts**: `package.json` and `packages/bruno-electron/package.json` will expose cross-platform build commands for Windows.
