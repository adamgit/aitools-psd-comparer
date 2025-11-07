import React, { useEffect, useRef } from 'react';
import { LayerDiff } from '../types';

interface DiffMapViewProps {
  layerDiff: LayerDiff | null;
}

export const DiffMapView: React.FC<DiffMapViewProps> = ({ layerDiff }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!layerDiff || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const hasA = !!layerDiff.layerA?.canvas;
    const hasB = !!layerDiff.layerB?.canvas;

    if (!hasA && !hasB) {
      canvas.width = 1;
      canvas.height = 1;
      return;
    }

    // Determine canvas dimensions - use the maximum dimensions
    const widthA = hasA ? layerDiff.layerA!.canvas!.width : 0;
    const heightA = hasA ? layerDiff.layerA!.canvas!.height : 0;
    const widthB = hasB ? layerDiff.layerB!.canvas!.width : 0;
    const heightB = hasB ? layerDiff.layerB!.canvas!.height : 0;
    
    const width = Math.max(widthA, widthB);
    const height = Math.max(heightA, heightB);

    canvas.width = width;
    canvas.height = height;

    // Get image data from both layers
    let imageDataA: ImageData | null = null;
    let imageDataB: ImageData | null = null;

    if (hasA) {
      const ctxA = layerDiff.layerA!.canvas!.getContext('2d');
      if (ctxA) {
        imageDataA = ctxA.getImageData(0, 0, widthA, heightA);
      }
    }

    if (hasB) {
      const ctxB = layerDiff.layerB!.canvas!.getContext('2d');
      if (ctxB) {
        imageDataB = ctxB.getImageData(0, 0, widthB, heightB);
      }
    }

    // Create output image data
    const outputData = ctx.createImageData(width, height);

    // Color definitions
    const colorA = { r: 0, g: 162, b: 232 }; // Light blue for File A
    const colorB = { r: 0, g: 200, b: 83 }; // Light green for File B
    const colorDiff = { r: 255, g: 0, b: 0 }; // Red for differences

    for (let i = 0; i < outputData.data.length; i += 4) {
      const pixelIndex = i / 4;
      const x = pixelIndex % width;
      const y = Math.floor(pixelIndex / width);

      // Check if pixel is within bounds of each layer's canvas
      const inBoundsA = imageDataA && x < widthA && y < heightA;
      const inBoundsB = imageDataB && x < widthB && y < heightB;
      
      // Calculate index in each layer's image data
      const indexA = inBoundsA ? (y * widthA + x) * 4 : -1;
      const indexB = inBoundsB ? (y * widthB + x) * 4 : -1;

      const hasPixelA = inBoundsA && imageDataA && imageDataA.data[indexA + 3] > 0;
      const hasPixelB = inBoundsB && imageDataB && imageDataB.data[indexB + 3] > 0;

      if (hasPixelA && hasPixelB && imageDataA && imageDataB) {
        // Both layers render this pixel - check if colors are the same
        const rA = imageDataA.data[indexA];
        const gA = imageDataA.data[indexA + 1];
        const bA = imageDataA.data[indexA + 2];
        
        const rB = imageDataB.data[indexB];
        const gB = imageDataB.data[indexB + 1];
        const bB = imageDataB.data[indexB + 2];

        if (rA === rB && gA === gB && bA === bB) {
          // Same color - white pixel
          outputData.data[i] = 255;     // R
          outputData.data[i + 1] = 255; // G
          outputData.data[i + 2] = 255; // B
          outputData.data[i + 3] = 255; // A
        } else {
          // Different colors - red pixel
          outputData.data[i] = colorDiff.r;     // R
          outputData.data[i + 1] = colorDiff.g; // G
          outputData.data[i + 2] = colorDiff.b; // B
          outputData.data[i + 3] = 255;         // A
        }
      } else if (hasPixelA && !hasPixelB) {
        // Only in A - use File A color
        outputData.data[i] = colorA.r;     // R
        outputData.data[i + 1] = colorA.g; // G
        outputData.data[i + 2] = colorA.b; // B
        outputData.data[i + 3] = 255;     // A
      } else if (!hasPixelA && hasPixelB) {
        // Only in B - use File B color
        outputData.data[i] = colorB.r;     // R
        outputData.data[i + 1] = colorB.g; // G
        outputData.data[i + 2] = colorB.b; // B
        outputData.data[i + 3] = 255;     // A
      } else {
        // Neither renders - transparent/black
        outputData.data[i] = 0;     // R
        outputData.data[i + 1] = 0; // G
        outputData.data[i + 2] = 0; // B
        outputData.data[i + 3] = 0; // A
      }
    }

    ctx.putImageData(outputData, 0, 0);
  }, [layerDiff]);

  if (!layerDiff) {
    return (
      <div className="diff-map-view">
        <h2>Diff Map</h2>
        <div className="no-selection">Select a layer from the list to see the diff map</div>
      </div>
    );
  }

  const hasA = !!layerDiff.layerA;
  const hasB = !!layerDiff.layerB;

  if (!hasA && !hasB) {
    return (
      <div className="diff-map-view">
        <h2>Diff Map: {layerDiff.name}</h2>
        <div className="no-selection">No layer data available</div>
      </div>
    );
  }

  return (
    <div className="diff-map-view">
      <h2>Diff Map: {layerDiff.name}</h2>
      <div className="diff-map-legend">
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: 'white', border: '1px solid #ccc' }}></div>
          <span>Rendered by both (same color)</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: 'rgb(0, 162, 232)' }}></div>
          <span>Only in File A</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: 'rgb(0, 200, 83)' }}></div>
          <span>Only in File B</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: 'rgb(255, 0, 0)' }}></div>
          <span>Both render but different colors</span>
        </div>
      </div>
      <canvas ref={canvasRef} className="diff-map-canvas" />
    </div>
  );
};

