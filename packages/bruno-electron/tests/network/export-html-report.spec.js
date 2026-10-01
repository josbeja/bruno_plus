const { exportHtmlReportHandler } = require('../../src/ipc/network/index');
const { dialog } = require('electron');
const fsPromises = require('fs/promises');
const { generateHtmlReport } = require('@usebruno/common/runner');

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
  generateHtmlReport: jest.fn().mockReturnValue('<html><body>Report</body></html>')
}));

describe('exportHtmlReportHandler', () => {
  let mainWindowMock;

  beforeEach(() => {
    jest.clearAllMocks();
    mainWindowMock = {};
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
});
