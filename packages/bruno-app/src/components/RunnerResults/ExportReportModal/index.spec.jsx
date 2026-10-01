import '@testing-library/jest-dom';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ExportReportModal from './index';

jest.mock('components/Modal', () => {
  const React = require('react');
  return function MockModal(props) {
    return React.createElement(
      'div',
      { 'data-testid': 'mock-modal' },
      React.createElement('div', null, props.title),
      React.createElement('div', null, props.children),
      React.createElement('button', { onClick: props.handleConfirm }, props.confirmText || 'Export'),
      React.createElement('button', { onClick: props.handleCancel }, props.cancelText || 'Cancel')
    );
  };
});

describe('ExportReportModal', () => {
  const mockOnClose = jest.fn();
  const mockOnConfirm = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with default values and confirms with defaults', () => {
    render(<ExportReportModal onClose={mockOnClose} onConfirm={mockOnConfirm} />);

    expect(screen.getByText('Export HTML Report')).toBeInTheDocument();
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeChecked();

    const input = screen.getByRole('spinbutton');
    expect(input).toHaveValue(1024);

    fireEvent.click(screen.getByText('Export'));
    expect(mockOnConfirm).toHaveBeenCalledWith({
      truncateLargeResponses: true,
      maxResponseSizeKb: 1024
    });
  });

  it('allows unchecking truncation and passes false on confirm', () => {
    render(<ExportReportModal onClose={mockOnClose} onConfirm={mockOnConfirm} />);

    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);
    expect(checkbox).not.toBeChecked();

    // Input should be hidden when unchecked
    expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('Export'));
    expect(mockOnConfirm).toHaveBeenCalledWith({
      truncateLargeResponses: false,
      maxResponseSizeKb: 1024
    });
  });

  it('allows changing max body size in KB', () => {
    render(<ExportReportModal onClose={mockOnClose} onConfirm={mockOnConfirm} />);

    const input = screen.getByRole('spinbutton');
    fireEvent.change(input, { target: { value: '2048' } });

    fireEvent.click(screen.getByText('Export'));
    expect(mockOnConfirm).toHaveBeenCalledWith({
      truncateLargeResponses: true,
      maxResponseSizeKb: 2048
    });
  });

  it('calls onClose when clicking Cancel', () => {
    render(<ExportReportModal onClose={mockOnClose} onConfirm={mockOnConfirm} />);

    fireEvent.click(screen.getByText('Cancel'));
    expect(mockOnClose).toHaveBeenCalled();
    expect(mockOnConfirm).not.toHaveBeenCalled();
  });
});
