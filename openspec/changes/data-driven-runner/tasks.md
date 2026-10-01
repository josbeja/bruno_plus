# Tasks

## 1. Utilities and Types (Fase 1: Capa Común y Parsers)

- [ ] 1.1 Add CSV and JSON parsing utilities in `packages/bruno-common` and verify exports work correctly.
- [ ] 1.2 Update `T_RunnerResults` in `packages/bruno-common/src/runner/types/index.ts` to include `iterationIndex` and `iterationData` and verify type checks pass.
- [ ] 1.3 Write unit tests for the CSV and JSON parsing logic in `packages/bruno-common` and verify they pass (`npm test`).

## 2. Redux State and Actions (Fase 2: Gestión de Estado)

- [ ] 2.1 Update `runCollectionFolder` action in `packages/bruno-app/src/providers/ReduxStore/slices/collections/actions.js` to accept and pass the data file path. Verify the payload includes the file path.
- [ ] 2.2 Update runner result reducers in `packages/bruno-app/src/providers/ReduxStore/slices/collections/index.js` to handle grouping results by `iterationIndex`. Verify state shape reflects iteration grouping.

## 3. UI Updates (Fase 3: Interfaz Gráfica Bruno App)

- [ ] 3.1 Add a file picker component for `.csv` and `.json` files in `packages/bruno-app/src/components/RunnerResults/RunConfigurationPanel/index.jsx`. Verify the selected file path is passed to Redux.
- [ ] 3.2 Update `packages/bruno-app/src/components/RunnerResults/index.jsx` to display iteration tabs/selector and group requests per iteration. Verify UI renders iterations correctly based on mock state.

## 4. Runner Execution (Fase 4: Ejecución en Proceso Principal Electron)

- [ ] 4.1 Update `renderer:run-collection-folder` IPC handler in `packages/bruno-electron/src/ipc/network/index.js` to accept the `dataFile` parameter. Verify IPC logs correctly receive the file path.
- [ ] 4.2 Implement the outer iteration loop in `bruno-electron/src/ipc/network/index.js` that parses the data file and loops through each row. Verify logs indicate multiple runs.
- [ ] 4.3 Merge row data variables into the `envVars` context within the iteration loop in `bruno-electron/src/ipc/network/index.js`. Verify data file variables override existing environment variables.
- [ ] 4.4 Add automated integration tests for the parameterized iteration loop and verify they pass.

## 5. CLI Integration (Fase 5: Soporte en Bruno CLI)

- [ ] 5.1 Add `--data-file` option using `yargs` in `packages/bruno-cli/src/commands/run.js`. Verify the command line correctly parses the option.
- [ ] 5.2 Implement data file parsing and execution iteration logic in `packages/bruno-cli/src/commands/run.js`. Verify the CLI correctly executes parameterized runs.

## 6. Verificación Manual y Validación del Usuario (Fase 6: Tareas Manuales)

- [ ] 6.1 [Manual / Usuario] Preparar un archivo de prueba CSV (ej. `test-data.csv`) y JSON (ej. `test-data.json`) con al menos 2 filas de variables dinámicas.
- [ ] 6.2 [Manual / Usuario] Cargar el archivo en el runner de la app desktop, ejecutar la colección y verificar que las iteraciones sustituyan las variables correctamente en cada request.
- [ ] 6.3 [Manual / Usuario] Ejecutar la colección vía CLI (`bru run ... --data-file ./test-data.csv`) y confirmar la salida en consola y reporte generado.
