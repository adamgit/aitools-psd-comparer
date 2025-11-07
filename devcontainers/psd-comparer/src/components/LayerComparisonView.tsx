import React, { useEffect, useRef } from 'react';
import { LayerDiff } from '../types';

interface LayerComparisonViewProps {
  layerDiff: LayerDiff | null;
}

export const LayerComparisonView: React.FC<LayerComparisonViewProps> = ({ layerDiff }) => {
  const canvasARef = useRef<HTMLCanvasElement>(null);
  const canvasBRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!layerDiff) return;

    const canvasA = canvasARef.current;
    const canvasB = canvasBRef.current;

    if (layerDiff.layerA?.canvas && canvasA) {
      const ctx = canvasA.getContext('2d');
      if (ctx) {
        canvasA.width = layerDiff.layerA.canvas!.width;
        canvasA.height = layerDiff.layerA.canvas!.height;
        ctx.drawImage(layerDiff.layerA.canvas, 0, 0);
      }
    } else if (canvasA) {
      const ctx = canvasA.getContext('2d');
      if (ctx) {
        canvasA.width = 1;
        canvasA.height = 1;
        ctx.clearRect(0, 0, 1, 1);
      }
    }

    if (layerDiff.layerB?.canvas && canvasB) {
      const ctx = canvasB.getContext('2d');
      if (ctx) {
        canvasB.width = layerDiff.layerB.canvas!.width;
        canvasB.height = layerDiff.layerB.canvas!.height;
        ctx.drawImage(layerDiff.layerB.canvas, 0, 0);
      }
    } else if (canvasB) {
      const ctx = canvasB.getContext('2d');
      if (ctx) {
        canvasB.width = 1;
        canvasB.height = 1;
        ctx.clearRect(0, 0, 1, 1);
      }
    }
  }, [layerDiff]);

  if (!layerDiff) {
    return (
      <div className="layer-comparison-view">
        <h2>Layer Comparison</h2>
        <div className="no-selection">Select a layer from the list to compare</div>
      </div>
    );
  }

  const hasA = !!layerDiff.layerA;
  const hasB = !!layerDiff.layerB;

  return (
    <div className="layer-comparison-view">
      <h2>Layer Comparison: {layerDiff.name}</h2>
      <div className="comparison-container">
        <div className="comparison-side">
          <div className="comparison-label">File A {!hasA && '(Missing)'}</div>
          {hasA ? (
            <canvas ref={canvasARef} className="layer-canvas" />
          ) : (
            <div className="empty-layer">Layer not present in File A</div>
          )}
        </div>
        <div className="comparison-side">
          <div className="comparison-label">File B {!hasB && '(Missing)'}</div>
          {hasB ? (
            <canvas ref={canvasBRef} className="layer-canvas" />
          ) : (
            <div className="empty-layer">Layer not present in File B</div>
          )}
        </div>
      </div>
    </div>
  );
};

