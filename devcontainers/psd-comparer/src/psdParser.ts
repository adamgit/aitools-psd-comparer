import { readPsd } from 'ag-psd';
import { PSDData, LayerInfo, ComparisonResult, LayerDiff } from './types';

export async function parsePSDFile(file: File): Promise<PSDData> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = new Uint8Array(arrayBuffer);
  const psd = readPsd(buffer);

  const layers: LayerInfo[] = [];
  let unnamedLayerCount = 0;
  
  function extractLayers(layer: any, parentName = ''): void {
    if (!layer) return;

    const originalLayerName = layer.name || '';
    const isUnnamed = !originalLayerName || originalLayerName.trim() === '';
    const layerName = isUnnamed ? 'Unnamed Layer' : originalLayerName;
    const fullName = parentName ? `${parentName}/${layerName}` : layerName;

    // Count unnamed layers (layers with no name or empty name)
    if (isUnnamed) {
      unnamedLayerCount++;
    }

    // Include all layers, even if they don't have canvas (like groups)
    // For layers with canvas, we'll store it; for groups, we'll just store metadata
    const layerInfo: LayerInfo = {
      name: fullName,
      visible: layer.hidden !== true,
      opacity: layer.opacity !== undefined ? layer.opacity / 255 : 1,
      blendMode: layer.blendMode || 'normal',
      left: layer.left || 0,
      top: layer.top || 0,
      width: layer.canvas ? layer.canvas.width : 0,
      height: layer.canvas ? layer.canvas.height : 0,
      canvas: layer.canvas || undefined,
    };
    layers.push(layerInfo);

    // Recursively process children (for layer groups)
    if (layer.children) {
      layer.children.forEach((child: any) => {
        extractLayers(child, fullName);
      });
    }
  }

  if (psd.children) {
    psd.children.forEach((child: any) => {
      extractLayers(child);
    });
  }

  return {
    file,
    fileName: file.name,
    fileSize: file.size,
    fileDate: new Date(file.lastModified),
    width: psd.width || 0,
    height: psd.height || 0,
    layers,
    layerCount: layers.length,
    unnamedLayerCount,
  };
}

function compareLayers(layerA: LayerInfo, layerB: LayerInfo, useTolerance: boolean = false): boolean {
  if (layerA.name !== layerB.name) return false;
  
  // For layers with canvas, only compare pixel data - metadata differences don't make it "modified"
  // For layers without canvas (groups), compare metadata
  if (layerA.canvas && layerB.canvas) {
    const ctxA = layerA.canvas.getContext('2d');
    const ctxB = layerB.canvas.getContext('2d');
    if (ctxA && ctxB) {
      const imageDataA = ctxA.getImageData(0, 0, layerA.canvas.width, layerA.canvas.height);
      const imageDataB = ctxB.getImageData(0, 0, layerB.canvas.width, layerB.canvas.height);
      
      if (imageDataA.data.length !== imageDataB.data.length) return false;
      
      if (useTolerance) {
        // Use tolerance for pixel comparison to handle compression artifacts and rounding
        // Allow small differences (up to 2 in RGB values) and ignore alpha channel differences
        // if both pixels are fully transparent or fully opaque
        const pixelTolerance = 2;
        const totalPixels = imageDataA.data.length / 4;
        let differentPixels = 0;
        const maxDifferentPixels = Math.ceil(totalPixels * 0.01); // Allow up to 1% of pixels to differ
        
        for (let i = 0; i < imageDataA.data.length; i += 4) {
          const rA = imageDataA.data[i];
          const gA = imageDataA.data[i + 1];
          const bA = imageDataA.data[i + 2];
          const aA = imageDataA.data[i + 3];
          
          const rB = imageDataB.data[i];
          const gB = imageDataB.data[i + 1];
          const bB = imageDataB.data[i + 2];
          const aB = imageDataB.data[i + 3];
          
          // Check if pixels are significantly different
          const rDiff = Math.abs(rA - rB);
          const gDiff = Math.abs(gA - gB);
          const bDiff = Math.abs(bA - bB);
          const aDiff = Math.abs(aA - aB);
          
          // If alpha is very low (transparent), ignore RGB differences
          const isTransparent = aA < 10 && aB < 10;
          
          if (!isTransparent && (rDiff > pixelTolerance || gDiff > pixelTolerance || bDiff > pixelTolerance)) {
            differentPixels++;
            if (differentPixels > maxDifferentPixels) {
              return false;
            }
          } else if (isTransparent && aDiff > pixelTolerance) {
            // For transparent pixels, only check alpha if it's significantly different
            differentPixels++;
            if (differentPixels > maxDifferentPixels) {
              return false;
            }
          }
        }
        
        // If we got here, the images are similar enough (within tolerance)
        return true;
      } else {
        // Exact comparison - no tolerance
        for (let i = 0; i < imageDataA.data.length; i++) {
          if (imageDataA.data[i] !== imageDataB.data[i]) return false;
        }
        return true;
      }
    }
  } else if (layerA.canvas || layerB.canvas) {
    // One has canvas, the other doesn't - they're different
    return false;
  } else {
    // Both don't have canvas (e.g., both are groups) - compare metadata
    if (layerA.visible !== layerB.visible) return false;
    if (Math.abs(layerA.opacity - layerB.opacity) > 0.01) return false;
    if (layerA.blendMode !== layerB.blendMode) return false;
    if (layerA.left !== layerB.left || layerA.top !== layerB.top) return false;
    if (layerA.width !== layerB.width || layerA.height !== layerB.height) return false;
  }
  
  return true;
}

export function comparePSDFiles(fileA: PSDData, fileB: PSDData, useTolerance: boolean = false): ComparisonResult {
  // Use Map<string, LayerInfo[]> to handle duplicate layer names
  const layerMapA = new Map<string, LayerInfo[]>();
  const layerMapB = new Map<string, LayerInfo[]>();
  
  fileA.layers.forEach(layer => {
    const existing = layerMapA.get(layer.name) || [];
    existing.push(layer);
    layerMapA.set(layer.name, existing);
  });
  
  fileB.layers.forEach(layer => {
    const existing = layerMapB.get(layer.name) || [];
    existing.push(layer);
    layerMapB.set(layer.name, existing);
  });
  
  const allLayerNames = new Set<string>();
  layerMapA.forEach((_, name) => allLayerNames.add(name));
  layerMapB.forEach((_, name) => allLayerNames.add(name));
  
  const layerDiffs: LayerDiff[] = [];
  
  allLayerNames.forEach(name => {
    const layersA = layerMapA.get(name) || [];
    const layersB = layerMapB.get(name) || [];
    
    // If both files have layers with this name
    if (layersA.length > 0 && layersB.length > 0) {
      // Match layers by comparing all combinations and finding best matches
      // For now, we'll compare the first layer from each, but track if there are duplicates
      const matchedIndicesA = new Set<number>();
      const matchedIndicesB = new Set<number>();
      
      // Try to match identical layers first
      for (let i = 0; i < layersA.length; i++) {
        if (matchedIndicesA.has(i)) continue;
        
        for (let j = 0; j < layersB.length; j++) {
          if (matchedIndicesB.has(j)) continue;
          
          if (compareLayers(layersA[i], layersB[j], useTolerance)) {
            // These layers are identical, no diff needed
            matchedIndicesA.add(i);
            matchedIndicesB.add(j);
            break;
          }
        }
      }
      
      // Report unmatched layers from A
      for (let i = 0; i < layersA.length; i++) {
        if (!matchedIndicesA.has(i)) {
          // Find if there's a similar but different layer in B
          let foundMatch = false;
          for (let j = 0; j < layersB.length; j++) {
            if (!matchedIndicesB.has(j)) {
              // This layer exists in both but is different
              layerDiffs.push({
                name: layersA.length > 1 || layersB.length > 1 
                  ? `${name} (instance ${i + 1})` 
                  : name,
                type: 'modified',
                layerA: layersA[i],
                layerB: layersB[j],
              });
              matchedIndicesA.add(i);
              matchedIndicesB.add(j);
              foundMatch = true;
              break;
            }
          }
          if (!foundMatch) {
            // This layer only exists in A (or all B layers are already matched)
            layerDiffs.push({
              name: layersA.length > 1 
                ? `${name} (instance ${i + 1})` 
                : name,
              type: 'onlyInA',
              layerA: layersA[i],
            });
          }
        }
      }
      
      // Report unmatched layers from B
      for (let j = 0; j < layersB.length; j++) {
        if (!matchedIndicesB.has(j)) {
          layerDiffs.push({
            name: layersB.length > 1 
              ? `${name} (instance ${j + 1})` 
              : name,
            type: 'onlyInB',
            layerB: layersB[j],
          });
        }
      }
      
      // If there are duplicates but all matched, we might still want to report it
      // For now, we only report if there are unmatched layers
    } else if (layersA.length > 0) {
      // All layers with this name are only in A
      layersA.forEach((layer, index) => {
        layerDiffs.push({
          name: layersA.length > 1 ? `${name} (instance ${index + 1})` : name,
          type: 'onlyInA',
          layerA: layer,
        });
      });
    } else if (layersB.length > 0) {
      // All layers with this name are only in B
      layersB.forEach((layer, index) => {
        layerDiffs.push({
          name: layersB.length > 1 ? `${name} (instance ${index + 1})` : name,
          type: 'onlyInB',
          layerB: layer,
        });
      });
    }
  });
  
  const modifiedCount = layerDiffs.filter(d => d.type === 'modified').length;
  const onlyInACount = layerDiffs.filter(d => d.type === 'onlyInA').length;
  const onlyInBCount = layerDiffs.filter(d => d.type === 'onlyInB').length;
  
  return {
    fileA,
    fileB,
    layerDiffs,
    totalDiffs: layerDiffs.length,
    modifiedCount,
    onlyInACount,
    onlyInBCount,
  };
}

