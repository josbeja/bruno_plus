const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { dialog } = require('electron');
const { createDatabase } = require('@usebruno/sqlite');
const { getFiles, getStatements } = require('../../src/services/sqlite');
const { readRunnerExchange, storeRunnerExchange } = require('../../src/services/runner-exchange');
const { exportHtmlReportHandler } = require('../../src/ipc/network/index');

jest.mock('electron', () => ({
  dialog: { showSaveDialog: jest.fn() },
  ipcMain: { handle: jest.fn() }
}));

jest.mock('../../src/services/sqlite', () => ({
  getStatements: jest.fn(),
  getFiles: jest.fn()
}));

const eventData = { collectionUid: 'collection-1' };
const inlineMaxBytes = 64;
const testResult = { description: 'checks the response', status: 'pass' };

const storeExchange = async ({
  requestUid,
  requestSent,
  body,
  status = 201,
  statusText = 'Created',
  duration = 145,
  headers = { 'content-type': 'application/json' }
}) => {
  expect(await storeRunnerExchange({
    requestUid,
    eventData,
    requestSent,
    responseReceived: {
      status,
      statusText,
      headers,
      duration,
      dataBuffer: Buffer.from(body).toString('base64')
    }
  })).toBe(true);
};

const readReportData = (html) => {
  expect(html).toContain('<!DOCTYPE html>');
  const encodedData = html.match(/const rawResults = JSON\.parse\(decodeBase64\('([^']+)'\)\);/)?.[1];
  return JSON.parse(Buffer.from(encodedData, 'base64').toString('utf8'));
};

describe('exportHtmlReportHandler', () => {
  const mainWindow = {};
  let tempDir;
  let reportPath;
  let opened;

  beforeEach(() => {
    jest.resetAllMocks();
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bruno-export-report-'));
    reportPath = path.join(tempDir, 'report.html');
    opened = createDatabase(':memory:', { filesDir: path.join(tempDir, 'files'), inlineMaxBytes });
    getStatements.mockReturnValue(opened.statements);
    getFiles.mockReturnValue(opened.files);
    dialog.showSaveDialog.mockResolvedValue({ canceled: false, filePath: reportPath });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    opened.db.close();
    fs.rmSync(tempDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  });

  const exportReport = async (args) => {
    await expect(exportHtmlReportHandler(mainWindow, args)).resolves.toEqual({ success: true, filePath: reportPath });
    return readReportData(fs.readFileSync(reportPath, 'utf8'));
  };

  it('returns cancelled without writing a report when the user cancels the save dialog', async () => {
    dialog.showSaveDialog.mockResolvedValueOnce({ canceled: true, filePath: null });

    const result = await exportHtmlReportHandler(mainWindow, { runnerResults: [], collectionName: 'My Collection' });

    expect(dialog.showSaveDialog).toHaveBeenCalledWith(mainWindow, expect.objectContaining({
      title: 'Export HTML Report',
      defaultPath: 'My Collection-report.html',
      filters: [{ name: 'HTML Files', extensions: ['html'] }]
    }));
    expect(fs.existsSync(reportPath)).toBe(false);
    expect(result).toEqual({ success: false, cancelled: true });
  });

  it('writes the generated HTML to the selected path with run metadata', async () => {
    const report = await exportReport({
      runnerResults: [],
      collectionName: 'Test Collection',
      environmentName: 'Production',
      runCompletionTime: '2026-10-01T12:00:00.000Z'
    });

    expect(report).toMatchObject({
      results: [],
      version: 'Bruno Plus',
      environment: 'Production',
      runCompletionTime: '2026-10-01T12:00:00.000Z'
    });
  });

  it('includes HTTP details from inline and disk-backed exchanges in the generated HTML', async () => {
    const requestSent = {
      method: 'POST',
      url: 'https://example.test/items?limit=2&sort=name',
      headers: { 'content-type': 'application/json', 'x-request-id': 'request-1' },
      data: { name: 'New Item' }
    };
    const responseHeaders = { 'content-type': 'application/json', 'x-response-id': 'response-1' };
    const inlineBody = { id: 1, name: 'New Item' };
    const diskBody = { id: 2, name: 'x'.repeat(inlineMaxBytes) };
    await storeExchange({ requestUid: 'inline-1', requestSent, body: JSON.stringify(inlineBody), headers: responseHeaders });
    await storeExchange({ requestUid: 'disk-1', requestSent, body: JSON.stringify(diskBody) });

    expect(opened.statements.execute('get_runner_response', { request_uid: 'inline-1' }).body_data).not.toBeNull();
    expect(opened.statements.execute('get_runner_response', { request_uid: 'disk-1' }).body_data).toBeNull();

    const report = await exportReport({
      runnerResults: [
        { iterationIndex: 0, results: [{ requestUid: 'inline-1', name: 'Create Item', status: 'pass', testResults: [testResult] }] },
        { iterationIndex: 1, results: [{ requestUid: 'disk-1', name: 'Create Item', status: 'pass' }] }
      ]
    });

    expect(report.results.map(({ iterationIndex }) => iterationIndex)).toEqual([0, 1]);
    expect(report.results[0].results[0]).toMatchObject({
      request: requestSent,
      response: { status: 201, statusText: 'Created', headers: responseHeaders, data: inlineBody, responseTime: 145 },
      testResults: [testResult],
      runDuration: 0.145
    });
    expect(report.results[1].results[0].response.data).toEqual(diskBody);
  });

  it('truncates a stored response to 1024 KB by default and includes its original size', async () => {
    const maxBytes = 1024 * 1024;
    const prefix = 'x'.repeat(maxBytes);
    await storeExchange({
      requestUid: 'large',
      body: prefix + 'x'.repeat(512),
      headers: { 'content-type': 'text/plain' }
    });

    const report = await exportReport({ runnerResults: [{ requestUid: 'large' }] });
    const body = report.results[0].results[0].response.data;

    expect(body).toBe(prefix + '\n\n... [Response body truncated - showing first 1024 KB of 1024.5 KB]');
  });

  it('applies an explicit byte limit without splitting a multibyte character', async () => {
    const prefix = 'x'.repeat(1023);
    await storeExchange({
      requestUid: 'large',
      body: prefix + '\u{1F680}' + 'x'.repeat(1024),
      headers: { 'content-type': 'text/plain' }
    });

    const report = await exportReport({
      runnerResults: [{ requestUid: 'large' }],
      options: { truncateLargeResponses: true, maxResponseSizeKb: 1 }
    });

    expect(report.results[0].results[0].response.data).toBe(prefix + '\n\n... [Response body truncated - showing first 1 KB of 2.0 KB]');
  });

  it('exports the full stored response with truncation off when the preview is download-only', async () => {
    const body = 'x'.repeat(1024 * 1024) + '--- full response ends here ---';
    await storeExchange({ requestUid: 'large', body, headers: { 'content-type': 'text/plain' } });
    expect((await readRunnerExchange('large', 1)).responseReceived).toMatchObject({
      data: null,
      storedRequestUid: 'large'
    });

    const report = await exportReport({
      runnerResults: [{ requestUid: 'large' }],
      options: { truncateLargeResponses: false, maxResponseSizeKb: 1 }
    });

    expect(report.results[0].results[0].response.data).toBe(body);
  });

  it('retains available result fields and diagnostics when an exchange was not stored', async () => {
    const skipped = { requestUid: 'missing', status: 'skipped', skipReason: 'bail', error: 'Skipped after a failure' };
    const failed = { requestUid: 'error', status: 'error', error: 'Request failed', response: { status: 503, data: 'Unavailable' } };

    const report = await exportReport({ runnerResults: [skipped, failed] });

    expect(report.results[0].results).toMatchObject([skipped, failed]);
    expect(report.results[0].summary).toMatchObject({ skippedRequests: 1, errorRequests: 1 });
  });

  it('writes fallback data when storage fails to read an exchange', async () => {
    getStatements.mockReturnValueOnce({ execute: () => { throw new Error('Database locked'); } });
    const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const request = { method: 'GET', url: 'https://example.test/fallback' };

    const report = await exportReport({
      runnerResults: [{ requestUid: 'missing', request, response: { status: 200, data: 'Fallback data' } }]
    });

    expect(report.results[0].results[0]).toMatchObject({ request, response: { status: 200, data: 'Fallback data' } });
    expect(warning).toHaveBeenCalled();
  });
});
