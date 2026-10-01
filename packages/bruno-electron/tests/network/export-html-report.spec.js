const { exportHtmlReportHandler, hydrateRunnerResultsFromSqlite } = require('../../src/ipc/network/index');
const { dialog } = require('electron');
const fsPromises = require('fs/promises');
const { generateHtmlReport } = require('@usebruno/common/runner');
const { getStatements } = require('../../src/services/sqlite');

jest.mock('electron', () => ({
  dialog: {
    showSaveDialog: jest.fn()
  },
  ipcMain: {
    handle: jest.fn()
  }
}));

jest.mock('fs/promises', () => ({
  writeFile: jest.fn()
}));

jest.mock('@usebruno/common/runner', () => ({
  generateHtmlReport: jest.fn().mockReturnValue('<html><body>Report</body></html>'),
  getRunnerSummary: jest.fn().mockReturnValue({})
}));

jest.mock('../../src/services/sqlite', () => ({
  getStatements: jest.fn()
}));

describe('exportHtmlReportHandler', () => {
  let mainWindowMock;
  let mockExecute;

  beforeEach(() => {
    jest.clearAllMocks();
    mainWindowMock = {};
    mockExecute = jest.fn();
    getStatements.mockReturnValue({
      execute: mockExecute
    });
  });

  it('should return cancelled when user cancels the save dialog', async () => {
    dialog.showSaveDialog.mockResolvedValueOnce({
      canceled: true,
      filePath: null
    });

    const result = await exportHtmlReportHandler(mainWindowMock, {
      runnerResults: [],
      collectionName: 'My Collection'
    });

    expect(dialog.showSaveDialog).toHaveBeenCalledWith(mainWindowMock, expect.objectContaining({
      title: 'Export HTML Report',
      defaultPath: 'My Collection-report.html',
      filters: [{ name: 'HTML Files', extensions: ['html'] }]
    }));
    expect(fsPromises.writeFile).not.toHaveBeenCalled();
    expect(result).toEqual({ success: false, cancelled: true });
  });

  it('should generate report and write to file when user chooses a path', async () => {
    dialog.showSaveDialog.mockResolvedValueOnce({
      canceled: false,
      filePath: '/path/to/save/report.html'
    });
    fsPromises.writeFile.mockResolvedValueOnce();

    const mockRunnerResults = [
      {
        iterationIndex: 0,
        results: [],
        summary: {}
      }
    ];

    const result = await exportHtmlReportHandler(mainWindowMock, {
      runnerResults: mockRunnerResults,
      collectionName: 'Test Coll',
      environmentName: 'Production',
      runCompletionTime: '2026-10-01T12:00:00.000Z'
    });

    expect(generateHtmlReport).toHaveBeenCalledWith({
      runnerResults: mockRunnerResults,
      version: 'Bruno Plus',
      environment: 'Production',
      runCompletionTime: '2026-10-01T12:00:00.000Z'
    });
    expect(fsPromises.writeFile).toHaveBeenCalledWith(
      '/path/to/save/report.html',
      '<html><body>Report</body></html>',
      'utf-8'
    );
    expect(result).toEqual({ success: true, filePath: '/path/to/save/report.html' });
  });

  it('should hydrate request and response from SQLite for matching requestUid', async () => {
    dialog.showSaveDialog.mockResolvedValueOnce({
      canceled: false,
      filePath: '/path/to/save/report.html'
    });
    fsPromises.writeFile.mockResolvedValueOnce();

    mockExecute.mockReturnValueOnce([
      {
        request_uid: 'req-123',
        request: JSON.stringify({
          method: 'POST',
          url: 'https://api.example.com/items',
          headers: { 'content-type': 'application/json' },
          data: { name: 'New Item' }
        }),
        response: JSON.stringify({
          status: 201,
          statusText: 'Created',
          headers: { 'content-type': 'application/json' },
          data: { id: 1, name: 'New Item' },
          responseTime: 145
        })
      }
    ]);

    const mockRunnerResults = [
      {
        iterationIndex: 0,
        results: [
          {
            requestUid: 'req-123',
            name: 'Create Item',
            status: 'pass'
          }
        ]
      }
    ];

    await exportHtmlReportHandler(mainWindowMock, {
      collectionUid: 'coll-1',
      runnerResults: mockRunnerResults,
      collectionName: 'Test Coll'
    });

    expect(mockExecute).toHaveBeenCalledWith('get_runner_responses_for_collection', { collection_uid: 'coll-1' });

    const calledRunnerResults = generateHtmlReport.mock.calls[0][0].runnerResults;
    const hydratedItem = calledRunnerResults[0].results[0];

    expect(hydratedItem.request).toEqual({
      method: 'POST',
      url: 'https://api.example.com/items',
      headers: { 'content-type': 'application/json' },
      data: { name: 'New Item' }
    });
    expect(hydratedItem.response).toEqual({
      status: 201,
      statusText: 'Created',
      headers: { 'content-type': 'application/json' },
      data: { id: 1, name: 'New Item' },
      responseTime: 145
    });
  });

  it('should truncate response body when size exceeds threshold and truncation is enabled', async () => {
    dialog.showSaveDialog.mockResolvedValueOnce({
      canceled: false,
      filePath: '/path/to/save/report.html'
    });
    fsPromises.writeFile.mockResolvedValueOnce();

    const largeData = 'x'.repeat(2500); // 2.5 KB

    mockExecute.mockReturnValueOnce([
      {
        request_uid: 'req-big',
        request: JSON.stringify({ method: 'GET', url: 'https://api.example.com/big' }),
        response: JSON.stringify({
          status: 200,
          statusText: 'OK',
          data: largeData,
          responseTime: 80
        })
      }
    ]);

    const mockRunnerResults = [
      {
        iterationIndex: 0,
        results: [
          {
            requestUid: 'req-big',
            name: 'Big Response'
          }
        ]
      }
    ];

    await exportHtmlReportHandler(mainWindowMock, {
      collectionUid: 'coll-1',
      runnerResults: mockRunnerResults,
      options: {
        truncateLargeResponses: true,
        maxResponseSizeKb: 1 // 1 KB threshold
      }
    });

    const calledRunnerResults = generateHtmlReport.mock.calls[0][0].runnerResults;
    const hydratedItem = calledRunnerResults[0].results[0];

    expect(hydratedItem.response.data).toContain('... [Response body truncated - showing first 1 KB of 2.4 KB]');
    expect(hydratedItem.response.data.length).toBeLessThan(largeData.length);
  });

  it('should not truncate response body when truncation is disabled', async () => {
    dialog.showSaveDialog.mockResolvedValueOnce({
      canceled: false,
      filePath: '/path/to/save/report.html'
    });
    fsPromises.writeFile.mockResolvedValueOnce();

    const largeData = 'x'.repeat(2500);

    mockExecute.mockReturnValueOnce([
      {
        request_uid: 'req-big',
        request: JSON.stringify({ method: 'GET', url: 'https://api.example.com/big' }),
        response: JSON.stringify({
          status: 200,
          statusText: 'OK',
          data: largeData,
          responseTime: 80
        })
      }
    ]);

    const mockRunnerResults = [
      {
        iterationIndex: 0,
        results: [
          {
            requestUid: 'req-big',
            name: 'Big Response'
          }
        ]
      }
    ];

    await exportHtmlReportHandler(mainWindowMock, {
      collectionUid: 'coll-1',
      runnerResults: mockRunnerResults,
      options: {
        truncateLargeResponses: false,
        maxResponseSizeKb: 1
      }
    });

    const calledRunnerResults = generateHtmlReport.mock.calls[0][0].runnerResults;
    const hydratedItem = calledRunnerResults[0].results[0];

    expect(hydratedItem.response.data).toEqual(largeData);
  });

  it('should fallback gracefully when SQLite throws or returns no match', async () => {
    dialog.showSaveDialog.mockResolvedValueOnce({
      canceled: false,
      filePath: '/path/to/save/report.html'
    });
    fsPromises.writeFile.mockResolvedValueOnce();

    mockExecute.mockImplementationOnce(() => {
      throw new Error('Database locked');
    });

    const mockRunnerResults = [
      {
        iterationIndex: 0,
        results: [
          {
            requestUid: 'req-fallback',
            request: { method: 'GET', url: 'https://fallback.com', headers: {}, data: null },
            response: { status: 200, statusText: 'OK', headers: {}, data: 'fallback data', responseTime: 50 }
          }
        ]
      }
    ];

    await exportHtmlReportHandler(mainWindowMock, {
      collectionUid: 'coll-1',
      runnerResults: mockRunnerResults
    });

    const calledRunnerResults = generateHtmlReport.mock.calls[0][0].runnerResults;
    const hydratedItem = calledRunnerResults[0].results[0];

    expect(hydratedItem.request.url).toBe('https://fallback.com');
    expect(hydratedItem.response.data).toBe('fallback data');
  });
});
