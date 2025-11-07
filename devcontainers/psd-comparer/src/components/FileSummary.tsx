import React, { useState } from 'react';
import { PSDData } from '../types';

interface FileSummaryProps {
  file: PSDData;
  backgroundColor?: string;
}

export const FileSummary: React.FC<FileSummaryProps> = ({ file, backgroundColor }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="file-summary" style={{ backgroundColor: backgroundColor || '#f8f9fa' }}>
      <div className="summary-items-row">
        <span className="summary-item"><strong>Name:</strong> {file.fileName}</span>
        <span className="summary-item"><strong>Size:</strong> {formatFileSize(file.fileSize)}</span>
        <span className="summary-item"><strong>Dimensions:</strong> {file.width} × {file.height}</span>
        <span className="summary-item"><strong>Layers:</strong> {file.layerCount}</span>
        {file.unnamedLayerCount > 1 && (
          <span 
            className="summary-item unnamed-warning-item"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
          >
            <strong>⚠️ Unnamed:</strong> {file.unnamedLayerCount}
            {showTooltip && (
              <div className="warning-tooltip">
                <h3>⚠️ Warning: Unnamed Layers Detected</h3>
                <p>
                  This file has {file.unnamedLayerCount} unnamed layers.
                </p>
                <p>
                  <strong>Why this matters:</strong> The comparison tool uses layer names to match layers between files. 
                  When multiple layers have the same name (or no name), the tool cannot reliably determine which layers 
                  correspond to each other. This means that certain differences may not be detected, such as:
                </p>
                <ul>
                  <li>Modified layers that share the same name</li>
                  <li>Layers that exist in one file but not the other when they have duplicate names</li>
                  <li>Accurate tracking of layer changes between versions</li>
                </ul>
                <p>
                  <strong>Recommendation:</strong> Please modify your PSD files so that every layer has a unique, 
                  descriptive name. This will ensure accurate comparison results and allow the tool to properly detect 
                  all differences between the files.
                </p>
              </div>
            )}
          </span>
        )}
      </div>
    </div>
  );
};

