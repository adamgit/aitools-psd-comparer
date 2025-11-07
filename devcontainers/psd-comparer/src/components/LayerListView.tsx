import React from 'react';
import { LayerDiff } from '../types';

interface LayerListViewProps {
  layerDiffs: LayerDiff[];
  onLayerSelect: (layerDiff: LayerDiff) => void;
  selectedLayerName?: string;
}

export const LayerListView: React.FC<LayerListViewProps> = ({
  layerDiffs,
  onLayerSelect,
  selectedLayerName,
}) => {
  const getTypeLabel = (type: LayerDiff['type']): string => {
    switch (type) {
      case 'modified':
        return 'Modified';
      case 'onlyInA':
        return 'Only in A';
      case 'onlyInB':
        return 'Only in B';
      default:
        return type;
    }
  };

  const getTypeClass = (type: LayerDiff['type']): string => {
    switch (type) {
      case 'modified':
        return 'layer-type-modified';
      case 'onlyInA':
        return 'layer-type-only-a';
      case 'onlyInB':
        return 'layer-type-only-b';
      default:
        return '';
    }
  };

  return (
    <div className="layer-list-view">
      <h2>Layer Differences</h2>
      <div className="layer-list">
        {layerDiffs.length === 0 ? (
          <div className="no-differences">No differences found</div>
        ) : (
          layerDiffs.map((layerDiff, index) => (
            <div
              key={index}
              className={`layer-item ${getTypeClass(layerDiff.type)} ${
                selectedLayerName === layerDiff.name ? 'selected' : ''
              }`}
              onClick={() => onLayerSelect(layerDiff)}
            >
              <div className="layer-name">{layerDiff.name}</div>
              <div className="layer-type">{getTypeLabel(layerDiff.type)}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

