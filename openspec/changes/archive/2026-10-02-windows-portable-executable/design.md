# Design

## Context

Bruno uses `electron-builder` to package its desktop application, orchestrated through `scripts/build-electron.js` and `packages/bruno-electron/electron-builder-config.js`. See `proposal.md` - Why.

The current setup assumes bash scripts for platform-specific builds (`./scripts/build-electron.sh`), which prevents native execution in Windows PowerShell and CMD. In addition, the Windows target in `electron-builder-config.js` only configures `nsis` (installer) for both `x64` and `arm64`, and `build-electron.js` does not verify whether `packages/bruno-app/dist` has been compiled prior to packaging.

## Goals / Non-Goals

**Goals:**
- Provide a direct build command for a standalone Windows portable executable (`.exe`) that runs without installation.
- Implement Standard Portable mode, ensuring user data, preferences, and local databases remain persistent in `%APPDATA%\bruno`.
- Make Windows build scripts cross-platform using Node.js instead of shell scripts (`.sh`).
- Automatically verify and build frontend assets (`packages/bruno-app/dist`) when missing before preparing Electron web assets.
- Provide targeted architecture support (`x64`) for fast, reliable local packaging without arm64 cross-compilation overhead.

**Non-Goals:**
- Creating a USB/isolated-data portable mode (user data will use standard `%APPDATA%\bruno` as confirmed).
- Code signing configuration (distribution remains unsigned `sign: null` for local and community builds).
- Automatic updates for portable binaries (portable releases are updated by manual replacement of the `.exe`).

## Decisions

### 1. Electron-builder portable target configuration
- **Decision**: Add `portable` configuration to `packages/bruno-electron/electron-builder-config.js`:
  ```javascript
  win: {
    artifactName: '${name}_${version}_${arch}_win.${ext}',
    icon: 'resources/icons/win/icon.ico',
    target: [
      { target: 'nsis', arch: ['x64', 'arm64'] },
      { target: 'portable', arch: ['x64'] }
    ],
    sign: null,
    publisherName: 'Bruno Software Inc'
  },
  portable: {
    artifactName: '${name}_${version}_${arch}_portable.${ext}',
    requestExecutionLevel: 'user'
  }
  ```
- **Rationale**: Declaring the `portable` target block allows specifying a clean, descriptive artifact name and ensures execution at standard user level without requiring administrative elevation.
- **Alternatives considered**: Setting a custom directory for portable data (`portable.customDir`); rejected because the user specified Standard Portable mode where preferences and workspaces persist in `%APPDATA%\bruno`.

### 2. Multi-target and argument support in `scripts/build-electron.js`
- **Decision**: Enhance `scripts/build-electron.js` to parse command-line arguments:
  - OS argument: `win`, `mac`, `linux` (defaults to host platform).
  - Target argument: `portable`, `nsis`, `dir`, etc. (defaults to standard distribution).
  - Architecture argument: e.g., `--x64` or `--arch=x64` (defaults to `x64` on Windows when building portable).
- **Rationale**: Replaces reliance on `./scripts/build-electron.sh` with a pure Node.js runner that executes reliably on Windows PowerShell, CMD, Linux, and macOS.
- **Alternatives considered**: Writing separate `.ps1` or `.bat` scripts; rejected because Node.js is already guaranteed to exist in this monorepo environment.

### 3. Automated frontend asset check
- **Decision**: In `scripts/build-electron.js`, inspect `packages/bruno-app/dist`. If the directory or its `index.html` does not exist, automatically invoke `npm run build:web` before proceeding to copy files to `packages/bruno-electron/web`.
- **Rationale**: Eliminates the common pitfall where `packages/bruno-app/dist` was missing, resulting in an empty Electron package that opens to a blank screen.
- **Alternatives considered**: Exiting with an error message; rejected because automatically compiling the missing dependency provides a seamless single-command developer experience.

### 4. NPM script declarations
- **Decision**: Update `package.json` at root:
  - Update `"build:electron:win": "node ./scripts/build-electron.js win"`
  - Add `"build:electron:win:portable": "node ./scripts/build-electron.js win portable --x64"`
  - Add corresponding scripts in `packages/bruno-electron/package.json` (`dist:win:portable`).
- **Rationale**: Provides clear, standard script targets for developers and CI workflows.

## Risks / Trade-offs

- **[Compilation time for frontend + electron packaging]** → Mitigation: Checking existing `packages/bruno-app/dist` prevents redundant web builds if assets are already fresh; restricting portable build to `x64` cuts packaging time in half compared to dual `x64`/`arm64`.
- **[Windows Defender / SmartScreen warning on unsigned .exe]** → Mitigation: Standard for unsigned open-source binaries built locally; users can click "More info" -> "Run anyway".
