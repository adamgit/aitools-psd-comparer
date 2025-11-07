import React, { useState } from 'react';
import { PSDData } from '../types';

interface UnnamedLayersWarningProps {
  fileA: PSDData | null;
  fileB: PSDData | null;
}

export const UnnamedLayersWarning: React.FC<UnnamedLayersWarningProps> = ({ fileA, fileB }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const hasMultipleUnnamedA = fileA && fileA.unnamedLayerCount > 1;
  const hasMultipleUnnamedB = fileB && fileB.unnamedLayerCount > 1;

  if (!hasMultipleUnnamedA && !hasMultipleUnnamedB) {
    return null;
  }

  const warningText = hasMultipleUnnamedA && hasMultipleUnnamedB
    ? `⚠️ Warning: File A has ${fileA!.unnamedLayerCount} unnamed layers, File B has ${fileB!.unnamedLayerCount} unnamed layers`
    : hasMultipleUnnamedA
    ? `⚠️ Warning: File A has ${fileA!.unnamedLayerCount} unnamed layers`
    : `⚠️ Warning: File B has ${fileB!.unnamedLayerCount} unnamed layers`;

  return (
    <div className="unnamed-layers-warning-inline">
      <span 
        className="warning-text"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        {warningText}
      </span>
      {showTooltip && (
        <div className="warning-tooltip">
          <h3>⚠️ Warning: Unnamed Layers Detected</h3>
          <p>
            {hasMultipleUnnamedA && hasMultipleUnnamedB
              ? `File A has ${fileA!.unnamedLayerCount} unnamed layers and File B has ${fileB!.unnamedLayerCount} unnamed layers.`
              : hasMultipleUnnamedA
              ? `File A has ${fileA!.unnamedLayerCount} unnamed layers.`
              : `File B has ${fileB!.unnamedLayerCount} unnamed layers.`}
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
    </div>
  );
};

