export interface LayerInfo {
  name: string;
  visible: boolean;
  opacity: number;
  blendMode: string;
  left: number;
  top: number;
  width: number;
  height: number;
  imageData?: ImageData;
  canvas?: HTMLCanvasElement;
}

export interface PSDData {
  file: File;
  fileName: string;
  fileSize: number;
  fileDate: Date;
  width: number;
  height: number;
  layers: LayerInfo[];
  layerCount: number;
  unnamedLayerCount: number;
}

export type LayerDiffType = 'modified' | 'onlyInA' | 'onlyInB';

export interface LayerDiff {
  name: string;
  type: LayerDiffType;
  layerA?: LayerInfo;
  layerB?: LayerInfo;
}

export interface ComparisonResult {
  fileA: PSDData;
  fileB: PSDData;
  layerDiffs: LayerDiff[];
  totalDiffs: number;
  modifiedCount: number;
  onlyInACount: number;
  onlyInBCount: number;
}

