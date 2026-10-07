import React, { useState } from 'react';
import { Eye, EyeOff, Layers, Sliders, AlertCircle } from 'lucide-react';

interface HeatmapViewerProps {
  originalImageUrl: string;
  heatmapImageUrl?: string;
  defaultOpacity?: number;
  methodName?: string;
  peakCoords?: { x: number; y: number };
}

export const HeatmapViewer: React.FC<HeatmapViewerProps> = ({
  originalImageUrl,
  heatmapImageUrl,
  defaultOpacity = 0.65,
  methodName = 'Grad-CAM',
  peakCoords,
}) => {
  const [opacity, setOpacity] = useState<number>(defaultOpacity);
  const [viewMode, setViewMode] = useState<'overlay' | 'split'>('overlay');
  const [showPeakIndicator, setShowPeakIndicator] = useState<boolean>(true);

  return (
    <div
      className="glass-card"
      style={{
        padding: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
      }}
    >
      {/* Controls Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          borderBottom: '1px solid var(--border-subtle)',
          paddingBottom: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Layers size={16} style={{ color: 'var(--accent-cyan)' }} />
          <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
            Explainability Visualization: <span style={{ color: 'var(--accent-cyan)' }}>{methodName}</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {heatmapImageUrl && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sliders size={14} style={{ color: 'var(--text-muted)' }} />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Opacity:</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={opacity}
                onChange={(e) => setOpacity(parseFloat(e.target.value))}
                style={{ width: 90, accentColor: 'var(--accent-cyan)' }}
              />
              <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', width: 32 }}>
                {Math.round(opacity * 100)}%
              </span>
            </div>
          )}

          {heatmapImageUrl && (
            <div style={{ display: 'flex', gap: '0.25rem', background: 'rgba(255,255,255,0.05)', padding: 2, borderRadius: 6 }}>
              <button
                onClick={() => setViewMode('overlay')}
                style={{
                  padding: '0.25rem 0.5rem',
                  fontSize: '0.75rem',
                  borderRadius: 4,
                  background: viewMode === 'overlay' ? 'var(--accent-cyan)' : 'transparent',
                  color: viewMode === 'overlay' ? '#fff' : 'var(--text-secondary)',
                }}
              >
                Overlay
              </button>
              <button
                onClick={() => setViewMode('split')}
                style={{
                  padding: '0.25rem 0.5rem',
                  fontSize: '0.75rem',
                  borderRadius: 4,
                  background: viewMode === 'split' ? 'var(--accent-cyan)' : 'transparent',
                  color: viewMode === 'split' ? '#fff' : 'var(--text-secondary)',
                }}
              >
                Split
              </button>
            </div>
          )}

          {peakCoords && heatmapImageUrl && (
            <button
              onClick={() => setShowPeakIndicator(!showPeakIndicator)}
              title="Toggle Neural Attention Peak"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                fontSize: '0.75rem',
                color: showPeakIndicator ? 'var(--accent-cyan)' : 'var(--text-muted)',
              }}
            >
              {showPeakIndicator ? <Eye size={14} /> : <EyeOff size={14} />}
              Peak Focus
            </button>
          )}
        </div>
      </div>

      {/* Viewer Canvas */}
      {viewMode === 'overlay' || !heatmapImageUrl ? (
        <div
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: 512,
            aspectRatio: '1/1',
            margin: '0 auto',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            background: '#04070e',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          {originalImageUrl && (
            <img
              src={originalImageUrl}
              alt="Radiograph Study"
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
            />
          )}

          {heatmapImageUrl && (
            <img
              src={heatmapImageUrl}
              alt={`${methodName} Heatmap`}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                opacity: opacity,
                mixBlendMode: 'screen',
                pointerEvents: 'none',
                transition: 'opacity 0.1s ease',
              }}
            />
          )}

          {showPeakIndicator && peakCoords && heatmapImageUrl && opacity > 0.2 && (
            <div
              style={{
                position: 'absolute',
                left: `${(peakCoords.x / 512) * 100}%`,
                top: `${(peakCoords.y / 512) * 100}%`,
                transform: 'translate(-50%, -50%)',
                width: 24,
                height: 24,
                borderRadius: '50%',
                border: '2px solid #ef4444',
                boxShadow: '0 0 12px #ef4444',
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#fff' }} />
            </div>
          )}
        </div>
      ) : (
        /* Split view */
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1rem',
            width: '100%',
          }}
        >
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 600 }}>
              ORIGINAL RADIOGRAPH
            </div>
            <div
              style={{
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                background: '#04070e',
                border: '1px solid rgba(255,255,255,0.1)',
              }}
            >
              <img
                src={originalImageUrl}
                alt="Original Radiograph"
                style={{ width: '100%', aspectRatio: '1/1', objectFit: 'contain', display: 'block' }}
              />
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', marginBottom: 6, fontWeight: 600 }}>
              {methodName.toUpperCase()} GRADIENTS OVERLAY
            </div>
            <div
              style={{
                position: 'relative',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                background: '#04070e',
                border: '1px solid rgba(255,255,255,0.1)',
              }}
            >
              <img
                src={originalImageUrl}
                alt="Underlying Radiograph"
                style={{ width: '100%', aspectRatio: '1/1', objectFit: 'contain', display: 'block' }}
              />
              <img
                src={heatmapImageUrl}
                alt="Heatmap"
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  opacity: opacity,
                  mixBlendMode: 'screen',
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Model explanation disclaimer strictly separating model explanation from ground truth */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.75rem',
          color: 'var(--text-muted)',
          background: 'rgba(255, 255, 255, 0.03)',
          padding: '0.5rem 0.75rem',
          borderRadius: 'var(--radius-sm)',
        }}
      >
        <AlertCircle size={14} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
        <span>
          <strong>Model Explanation ≠ Ground-Truth Anatomical Localization:</strong> Visual heatmap represents neural network gradient activations, not clinical lesion segmentation or verified fracture contours.
        </span>
      </div>
    </div>
  );
};
