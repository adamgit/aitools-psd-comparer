import React, { useState, useRef } from 'react';
import { FileSummary } from './components/FileSummary';
import { LayerListView } from './components/LayerListView';
import { LayerComparisonView } from './components/LayerComparisonView';
import { DiffMapView } from './components/DiffMapView';
import { parsePSDFile, comparePSDFiles } from './psdParser';
import { PSDData, ComparisonResult, LayerDiff } from './types';
import './App.css';

function App() {
  const [fileA, setFileA] = useState<PSDData | null>(null);
  const [fileB, setFileB] = useState<PSDData | null>(null);
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);
  const [selectedLayer, setSelectedLayer] = useState<LayerDiff | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [useTolerance, setUseTolerance] = useState(false);

  const fileInputARef = useRef<HTMLInputElement>(null);
  const fileInputBRef = useRef<HTMLInputElement>(null);

  const handleFileASelect = async (file: File) => {
    setLoading(true);
    setError(null);
    setComparison(null);
    setSelectedLayer(null);
    try {
      const psdData = await parsePSDFile(file);
      setFileA(psdData);
    } catch (err) {
      setError(`Error parsing File A: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleFileBSelect = async (file: File) => {
    setLoading(true);
    setError(null);
    setComparison(null);
    setSelectedLayer(null);
    try {
      const psdData = await parsePSDFile(file);
      setFileB(psdData);
    } catch (err) {
      setError(`Error parsing File B: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleFileAButtonClick = () => {
    fileInputARef.current?.click();
  };

  const handleFileBButtonClick = () => {
    fileInputBRef.current?.click();
  };

  const handleFileAInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileASelect(file);
    }
  };

  const handleFileBInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileBSelect(file);
    }
  };

  const handleCompare = () => {
    if (fileA && fileB) {
      const comparisonResult = comparePSDFiles(fileA, fileB, useTolerance);
      setComparison(comparisonResult);
      setSelectedLayer(null);
    }
  };

  const handleToleranceToggle = () => {
    const newToleranceValue = !useTolerance;
    setUseTolerance(newToleranceValue);
    // Re-run comparison if files are already compared
    if (fileA && fileB && comparison) {
      const comparisonResult = comparePSDFiles(fileA, fileB, newToleranceValue);
      setComparison(comparisonResult);
      setSelectedLayer(null);
    }
  };

  const handleLayerSelect = (layerDiff: LayerDiff) => {
    setSelectedLayer(layerDiff);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>PSD Comparer</h1>
      </header>

      <div className="app-content">
        {loading && <div className="loading">Loading and parsing PSD files...</div>}
        {error && <div className="error">{error}</div>}

        <div className="summary-buttons-row">
          <div className="summary-item-inline">
            {fileA && (
              <FileSummary file={fileA} backgroundColor="#d1ecf1" />
            )}
          </div>
          <div className="file-select-group">
            <div className="file-select-buttons">
              <input
                ref={fileInputARef}
                type="file"
                accept=".psd"
                onChange={handleFileAInputChange}
                style={{ display: 'none' }}
              />
              <button className="compare-button-inline" onClick={handleFileAButtonClick}>
                Select File A
              </button>
              <input
                ref={fileInputBRef}
                type="file"
                accept=".psd"
                onChange={handleFileBInputChange}
                style={{ display: 'none' }}
              />
              <button className="compare-button-inline" onClick={handleFileBButtonClick}>
                Select File B
              </button>
            </div>
            {comparison && (
              <label className="tolerance-toggle-label-inline">
                <input
                  type="checkbox"
                  checked={useTolerance}
                  onChange={handleToleranceToggle}
                  className="tolerance-toggle"
                />
                <span>Use tolerance for pixel comparison</span>
              </label>
            )}
          </div>
          <div className="summary-item-inline">
            {fileB && (
              <FileSummary file={fileB} backgroundColor="#d4edda" />
            )}
          </div>
          {fileA && fileB && !comparison && (
            <button className="compare-button-inline" onClick={handleCompare}>
              Compare
            </button>
          )}
        </div>

        {comparison && (
          <div className="differences-summary">
            <span className="diff-summary-item">Modified: {comparison.modifiedCount}</span>
            <span className="diff-summary-item">Only in A: {comparison.onlyInACount}</span>
            <span className="diff-summary-item">Only in B: {comparison.onlyInBCount}</span>
            <span className="diff-summary-item">Total: {comparison.totalDiffs}</span>
          </div>
        )}

        {!fileA && !fileB && !loading && (
          <div className="placeholder-message">
            <p>Select a pair of files to compare.</p>
            <p>Each file can have no more than 1 unnamed layer (layer names are used to do 'modified' checks).</p>
          </div>
        )}

        {comparison && (
          <>
            <div className="comparison-layout">
              <div className="layers-column">
                <div className="view-section">
                  <LayerListView
                    layerDiffs={comparison.layerDiffs}
                    onLayerSelect={handleLayerSelect}
                    selectedLayerName={selectedLayer?.name}
                  />
                </div>
              </div>

              <div className="main-column">
                <div className="comparison-views-row">
                  <div className="view-section">
                    <LayerComparisonView layerDiff={selectedLayer} />
                  </div>

                  <div className="view-section">
                    <DiffMapView layerDiff={selectedLayer} />
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;

