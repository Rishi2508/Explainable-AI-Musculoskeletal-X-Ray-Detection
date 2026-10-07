import React, { useEffect } from 'react';
import { useAnalysis } from '../../context/AnalysisContext';
import { StepNavigationButtons } from '../../components/analysis/StepNavigationButtons';
import { AnalysisSummaryCard } from '../../components/analysis/AnalysisSummaryCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Scan, ShieldAlert, AlertOctagon, CheckCircle2, Clock, Cpu } from 'lucide-react';

export const Step5VisionPage: React.FC = () => {
  const {
    anatomy,
    visionResult,
    prediction,
    confidence,
    runVisionInference,
    isProcessing,
  } = useAnalysis();

  useEffect(() => {
    if (anatomy && !visionResult && !isProcessing) {
      runVisionInference();
    }
  }, [anatomy, visionResult, isProcessing, runVisionInference]);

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
            FLOW 08 — MAIN COMPUTER VISION ANALYSIS
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>MURA Study-Level Classifier</span>
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
          Step 5: Deep Learning Abnormality Inference
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Binary study-level evaluation (Normal vs Abnormal). Note: In strict adherence to MURA dataset boundaries, fracture bounding boxes and segmentation masks are not generated.
        </p>
      </div>

      <AnalysisSummaryCard />

      {isProcessing && <LoadingSpinner label="Running deep convolutional feature extraction..." subLabel="Executing DenseNet-169 backbone weights" />}

      {visionResult && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '1.5rem' }}>
          {/* Main classification result card */}
          <div
            className="glass-card"
            style={{
              padding: '2rem',
              border: prediction === 'Abnormal' ? '1px solid rgba(244, 63, 94, 0.4)' : '1px solid rgba(16, 185, 129, 0.4)',
              background: prediction === 'Abnormal' ? 'rgba(244, 63, 94, 0.04)' : 'rgba(16, 185, 129, 0.04)',
            }}
          >
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
              PRIMARY STUDY-LEVEL PREDICTION
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.75rem', marginBottom: '1.25rem' }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 'var(--radius-md)',
                  background: prediction === 'Abnormal' ? 'rgba(244, 63, 94, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: prediction === 'Abnormal' ? '#f43f5e' : '#10b981',
                }}
              >
                {prediction === 'Abnormal' ? <AlertOctagon size={32} /> : <CheckCircle2 size={32} />}
              </div>
              <div>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>
                  {prediction}
                </div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Model Certainty: <strong style={{ color: '#fff' }}>{((confidence || 0) * 100).toFixed(1)}%</strong>
                </div>
              </div>
            </div>

            {/* Probability Distribution Bar */}
            <div style={{ marginTop: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 6 }}>
                <span style={{ color: '#fb7185', fontWeight: 600 }}>
                  Abnormal: {(visionResult.abnormalProbability * 100).toFixed(1)}%
                </span>
                <span style={{ color: '#34d399', fontWeight: 600 }}>
                  Normal: {(visionResult.normalProbability * 100).toFixed(1)}%
                </span>
              </div>
              <div style={{ height: 10, background: 'rgba(255,255,255,0.08)', borderRadius: 5, overflow: 'hidden', display: 'flex' }}>
                <div
                  style={{
                    width: `${visionResult.abnormalProbability * 100}%`,
                    background: 'linear-gradient(90deg, #f43f5e, #fb923c)',
                  }}
                />
                <div
                  style={{
                    width: `${visionResult.normalProbability * 100}%`,
                    background: 'linear-gradient(90deg, #34d399, #10b981)',
                  }}
                />
              </div>
            </div>

            <div
              style={{
                marginTop: '1.5rem',
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
                lineHeight: 1.4,
                borderTop: '1px solid var(--border-subtle)',
                paddingTop: '0.85rem',
              }}
            >
              Study-level binary output according to Stanford MURA specifications. No unsupported sub-categories or fracture severity stages generated.
            </div>
          </div>

          {/* Model Architecture & Telemetry Card */}
          <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>Inference Telemetry</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Cpu size={14} /> Backbone:
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                  {visionResult.modelArchitecture}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Latent Feature Dimension:</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: '#fff' }}>
                  {visionResult.featureDimension} dims
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Clock size={14} /> Inference Latency:
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', color: '#fff' }}>
                  {visionResult.inferenceTimeMs} ms
                </span>
              </div>
            </div>

            <div
              style={{
                marginTop: 'auto',
                padding: '0.75rem',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255, 255, 255, 0.03)',
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
              }}
            >
              <strong>Next Pipeline Branch (Flow 08):</strong>
              {prediction === 'Abnormal'
                ? ' Abnormal pattern flagged → Passing to Flow 09 (Grad-CAM Explainability & Attention Overlay).'
                : ' Normal pattern flagged → Passing to Flow 09 for baseline saliency & Flow 10 Evidence Verification.'}
            </div>
          </div>
        </div>
      )}

      <StepNavigationButtons
        currentStep={5}
        canProceed={!!visionResult}
        isProcessing={isProcessing}
        nextStepLabel="Proceed to Explainability (Flow 09)"
      />
    </div>
  );
};
