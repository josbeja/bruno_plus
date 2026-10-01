# Tasks

## 1. Electron IPC & File Writing (Fase 1: Backend IPC)

- [x] 1.1 Implement `renderer:export-html-report` IPC handler in `packages/bruno-electron/src/ipc/network/index.js` to open `dialog.showSaveDialog` with default name `<collection-name>-report.html`, generate HTML via `generateHtmlReport`, write file using `fs.promises.writeFile`, and return result/cancellation status; verify handler handles canceled dialogs without writing files.

## 2. Renderer State Transformation & Redux Action (Fase 2: Redux & Mapeo)

- [x] 2.1 Create `exportHtmlReport` action in `packages/bruno-app/src/providers/ReduxStore/slices/collections/actions.js` that maps `runnerResult` items into `T_RunnerResults[]`, invokes `renderer:export-html-report`, and displays success/error toast notifications via `react-hot-toast`; verify error handling displays toast when write fails.

## 3. UI Component Integration (Fase 3: Componente UI)

- [x] 3.1 Add "Export HTML Report" button to runner toolbar in `packages/bruno-app/src/components/RunnerResults/index.jsx` alongside "Run Again" and "Reset", visible only when `runnerInfo.status === 'ended'`; verify button is hidden while run is executing.
- [x] 3.2 Connect button click to dispatch `exportHtmlReport(collection.uid)`; verify clicking invokes save dialog and passes collection name.

## 4. Verificación Manual y Validación del Usuario (Fase 4: Tareas Manuales)

- [x] 4.1 [Manual / Usuario] Iniciar la app (`npm run dev`), ejecutar una colección de prueba en el runner desktop y hacer clic en "Export HTML Report".
- [x] 4.2 [Manual / Usuario] Guardar el archivo `.html` generado mediante el cuadro de diálogo nativo y abrirlo en un navegador para verificar visualmente que las peticiones, assertions y métricas se muestren de forma íntegra.
