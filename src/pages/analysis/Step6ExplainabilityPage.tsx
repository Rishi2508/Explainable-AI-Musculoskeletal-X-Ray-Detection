import React, { useEffect, useState } from 'react';
import { useAnalysis } from '../../context/AnalysisContext';
import { StepNavigationButtons } from '../../components/analysis/StepNavigationButtons';
import { AnalysisSummaryCard } from '../../components/analysis/AnalysisSummaryCard';
import { HeatmapViewer } from '../../components/common/HeatmapViewer';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ExplainabilityMethod } from '../../types/analysis';
import { Sparkles, Layers, Sliders, AlertCircle, Info } from 'lucide-react';

export const Step6ExplainabilityPage: React.FC = () => {
  const {
    originalImage,
    explanation,
    runExplainability,
    isProcessing,
  } = useAnalysis();

  const [method, setMethod] = useState<ExplainabilityMethod>('Grad-CAM');

  useEffect(() => {
    if (originalImage && !explanation && !isProcessing) {
      runExplainability(method);
    }
  }, [originalImage, explanation, isProcessing, runExplainability, method]);

  const handleMethodChange = (newMethod: ExplainabilityMethod) => {
    setMethod(newMethod);
    runExplainability(newMethod);
  };

  const methods: ExplainabilityMethod[] = ['Grad-CAM', 'Grad-CAM++', 'Saliency Map', 'Attention Map'];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
          <span
            style={{
              fontSize: '0.72rem',
              fontFamily: 'var(--font-mono)',
              color: 'var(--accent-cyan)',
              background: 'rgba(6, 182, 212, 0.15)',
              padding: '0.15rem 0.5rem',
              borderRadius: '4px',
            }}
          >
            FLOW 09 — EXPLAINABILITY / LOCALIZATION
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Neural Gradient Backpropagation</span>
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
          Step 6: Visual Explanation & Saliency Heatmap
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Computing class-discriminative gradient activations to visualize which pixel clusters contributed most to the model decision.
        </p>
      </div>

      <AnalysisSummaryCard />

      {isProcessing && <LoadingSpinner label="Computing gradient-weighted class activation map..." subLabel="Backpropagating target layer gradients" />}

      {/* Method selector bar */}
      <div
        className="glass-card"
        style={{
          padding: '0.85rem 1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={16} style={{ color: 'var(--accent-cyan)' }} />
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Explainability Method:</span>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {methods.map((m) => (
            <button
              key={m}
              onClick={() => handleMethodChange(m)}
              style={{
                padding: '0.35rem 0.75rem',
                fontSize: '0.78rem',
                borderRadius: 'var(--radius-sm)',
                background: method === m ? 'rgba(14, 165, 233, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                border: method === m ? '1px solid #0ea5e9' : '1px solid var(--border-subtle)',
                color: method === m ? '#38bdf8' : 'var(--text-secondary)',
                fontWeight: method === m ? 600 : 500,
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Main Heatmap Viewer */}
      {explanation && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '1.5rem' }}>
          <div>
            <HeatmapViewer
              originalImageUrl={originalImage}
              heatmapImageUrl={explanation.heatmapImageUrl}
              defaultOpacity={explanation.overlayOpacity}
              methodName={explanation.method}
              peakCoords={explanation.peakActivationCoordinates}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Saliency Analysis Card */}
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff', marginBottom: '0.75rem' }}>
                Gradient Activation Summary
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                {explanation.explanationSummary}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Peak Gradient Focal Point:</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                    X: {explanation.peakActivationCoordinates.x}, Y: {explanation.peakActivationCoordinates.y}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Attention Concentration Ratio:</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: '#fff' }}>
                    {(explanation.attentionConcentrationRatio * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Crucial distinction note from Flow 09 */}
            <div
              className="glass-card"
              style={{
                padding: '1.25rem',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                background: 'rgba(245, 158, 11, 0.04)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                <AlertCircle size={18} style={{ color: '#f59e0b', flexShrink: 0, marginTop: 2 }} />
                <div>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fcd34d', marginBottom: 4 }}>
                    Flow 09 Invariant Principle:
                  </h4>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    <strong>Model Explanation ≠ Ground-Truth Anatomical Localization.</strong> The heatmap visualizes mathematical gradients from the penultimate convolution layer. It does not demarcate exact physical fracture boundaries or lesion perimeters.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <StepNavigationButtons
        currentStep={6}
        canProceed={!!explanation}
        isProcessing={isProcessing}
        nextStepLabel="Proceed to Evidence Verification (Flow 10)"
      />
    </div>
  );
};
