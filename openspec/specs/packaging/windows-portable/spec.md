# Capability: Windows Portable Packaging

## Purpose

Defines the distribution and runtime behavior of the standalone Windows portable executable, enabling users to run Bruno without prior installation while preserving existing configurations and workspaces.

## Requirements

### Requirement: Windows portable executable generation
The build system SHALL support generating a standalone Windows portable executable (`.exe`) via electron-builder target `portable` with naming format `${name}_${version}_${arch}_portable.exe`.

#### Scenario: Generating portable executable for x64
- **WHEN** the build command for Windows portable target with architecture x64 is executed
- **THEN** the system builds web application assets and packages a standalone executable in `packages/bruno-electron/out` named `bruno_<version>_x64_portable.exe`

### Requirement: Standard user data persistence
The portable executable SHALL execute without requiring administrative installation privileges and SHALL store and persist user data, settings, and SQLite databases in the standard `%APPDATA%\bruno` directory.

#### Scenario: Running without installation
- **WHEN** the user executes the portable `.exe` file on a Windows system
- **THEN** the application launches directly without displaying an installer wizard and connects to the user data stored in `%APPDATA%\bruno`

### Requirement: Cross-platform build script execution on Windows
The build scripts defined in `package.json` for Windows packaging SHALL be executable in native Windows shells (PowerShell, CMD) without dependencies on bash environments.

#### Scenario: Invoking build from PowerShell
- **WHEN** a developer runs `npm run build:electron:win:portable` or `npm run build:electron:win` from Windows PowerShell
- **THEN** the build script executes via Node.js without shell syntax errors and completes the packaging process

### Requirement: Frontend asset verification before packaging
The packaging script SHALL verify that compiled web assets exist in `packages/bruno-app/dist` before invoking electron-builder, and automatically trigger the compilation if assets are missing.

#### Scenario: Building electron when dist is missing
- **WHEN** the packaging script is executed and `packages/bruno-app/dist` does not exist
- **THEN** the build pipeline automatically compiles the web workspace (`npm run build:web`) before copying web assets to `packages/bruno-electron/web`
