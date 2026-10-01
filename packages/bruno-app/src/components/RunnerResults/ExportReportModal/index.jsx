import React, { useState } from 'react';
import Modal from 'components/Modal';

const ExportReportModal = ({ onClose, onConfirm }) => {
  const [truncateLargeResponses, setTruncateLargeResponses] = useState(true);
  const [maxResponseSizeKb, setMaxResponseSizeKb] = useState(1024);

  const handleSubmit = () => {
    onConfirm({
      truncateLargeResponses,
      maxResponseSizeKb: Number(maxResponseSizeKb) || 1024
    });
  };

  return (
    <Modal
      size="sm"
      title="Export HTML Report"
      confirmText="Export"
      cancelText="Cancel"
      handleConfirm={handleSubmit}
      handleCancel={onClose}
    >
      <div className="flex flex-col gap-4 text-sm">
        <div>
          <label className="flex items-center cursor-pointer select-none">
            <input
              type="checkbox"
              className="mr-2"
              checked={truncateLargeResponses}
              onChange={(e) => setTruncateLargeResponses(e.target.checked)}
            />
            <span className="font-medium">Truncate large response bodies</span>
          </label>
          <p className="text-xs text-muted mt-1 ml-5">
            Limits response body size to keep the exported report lightweight and prevent browser freezes.
          </p>
        </div>

        {truncateLargeResponses && (
          <div className="flex flex-col gap-1 ml-5">
            <label className="text-xs font-medium text-muted">
              Maximum response body size (KB)
            </label>
            <input
              type="number"
              min="1"
              max="524288"
              value={maxResponseSizeKb}
              onChange={(e) => setMaxResponseSizeKb(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="block textbox w-48 mt-1"
            />
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ExportReportModal;
