import React from 'react';
import { ComparisonResult } from '../types';

interface SummaryViewProps {
  comparison: ComparisonResult;
}

export const SummaryView: React.FC<SummaryViewProps> = ({ comparison }) => {
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleString();
  };

  return (
    <div className="summary-view">
      <h2>Summary</h2>
      <div className="summary-grid">
        <div className="summary-section summary-section-file-a">
          <h3>File A</h3>
          <div className="summary-item">
            <strong>Name:</strong> {comparison.fileA.fileName}
          </div>
          <div className="summary-item">
            <strong>Size:</strong> {formatFileSize(comparison.fileA.fileSize)}
          </div>
          <div className="summary-item">
            <strong>Date:</strong> {formatDate(comparison.fileA.fileDate)}
          </div>
          <div className="summary-item">
            <strong>Dimensions:</strong> {comparison.fileA.width} × {comparison.fileA.height}
          </div>
          <div className="summary-item">
            <strong>Layers:</strong> {comparison.fileA.layerCount}
          </div>
        </div>

        <div className="summary-section summary-section-file-b">
          <h3>File B</h3>
          <div className="summary-item">
            <strong>Name:</strong> {comparison.fileB.fileName}
          </div>
          <div className="summary-item">
            <strong>Size:</strong> {formatFileSize(comparison.fileB.fileSize)}
          </div>
          <div className="summary-item">
            <strong>Date:</strong> {formatDate(comparison.fileB.fileDate)}
          </div>
          <div className="summary-item">
            <strong>Dimensions:</strong> {comparison.fileB.width} × {comparison.fileB.height}
          </div>
          <div className="summary-item">
            <strong>Layers:</strong> {comparison.fileB.layerCount}
          </div>
        </div>

        <div className="summary-section">
          <h3>Differences</h3>
          <div className="summary-item">
            <strong>Total Differences:</strong> {comparison.totalDiffs}
          </div>
          <div className="summary-item">
            <strong>Modified Layers:</strong> {comparison.modifiedCount}
          </div>
          <div className="summary-item">
            <strong>Only in File A:</strong> {comparison.onlyInACount}
          </div>
          <div className="summary-item">
            <strong>Only in File B:</strong> {comparison.onlyInBCount}
          </div>
        </div>
      </div>
    </div>
  );
};

