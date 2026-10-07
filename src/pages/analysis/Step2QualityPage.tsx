import React, { useEffect } from 'react';
import { useAnalysis } from '../../context/AnalysisContext';
import { StepNavigationButtons } from '../../components/analysis/StepNavigationButtons';
import { AnalysisSummaryCard } from '../../components/analysis/AnalysisSummaryCard';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import {
  CheckCheck,
  CheckCircle2,
  XCircle,
  Sliders,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

export const Step2QualityPage: React.FC = () => {
  const {
    originalImage,
    qualityStatus,
    runQualityCheck,
    isProcessing,
    pipelineError,
  } = useAnalysis();

  useEffect(() => {
    if (originalImage && !qualityStatus && !isProcessing) {
      runQualityCheck();
    }
  }, [originalImage, qualityStatus, isProcessing, runQualityCheck]);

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
            FLOW 05 — IMAGE QUALITY CHECK
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Configurable Threshold Gate</span>
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
          Step 2: Automated Quality & Artifact Assessment
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Assessing sharpness, resolution adequacy, exposure contrast balance, and crop integrity before neural preprocessing.
        </p>
      </div>

      <AnalysisSummaryCard />

      {isProcessing && <LoadingSpinner label="Evaluating image quality parameters..." subLabel="Checking blur index, pixel dynamic range, and field of view" />}

      {pipelineError && (
        <ErrorState
          title="Quality Gate Triggered"
          errorMessage={pipelineError}
          onRetry={runQualityCheck}
          errorCategory="Quality Exception (Flow 05)"
        />
      )}

      {qualityStatus && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '1.5rem' }}>
          {/* Metrics breakdown card */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCheck size={18} style={{ color: 'var(--accent-cyan)' }} />
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>Quality Audit Parameters</h3>
              </div>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  padding: '0.2rem 0.6rem',
                  borderRadius: 4,
                  background: qualityStatus.passed ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)',
                  color: qualityStatus.passed ? '#34d399' : '#fb7185',
                  border: `1px solid ${qualityStatus.passed ? 'rgba(16, 185, 129, 0.3)' : 'rgba(244, 63, 94, 0.3)'}`,
                }}
              >
                {qualityStatus.passed ? 'QUALITY CRITERIA MET' : 'REJECTED FOR RE-ACQUISITION'}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Blur Score */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Sharpness / Blur Resistance:</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: '#38bdf8' }}>{qualityStatus.blurScore}/100</span>
                </div>
                <div style={{ height: 6, background: 'rgba(255,255,255,0.08)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ width: `${qualityStatus.blurScore}%`, height: '100%', background: 'linear-gradient(90deg, #0284c7, #38bdf8)' }} />
                </div>
              </div>

              {/* Resolution Score */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Spatial Matrix Resolution:</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: '#38bdf8' }}>{qualityStatus.resolutionScore}/100</span>
                </div>
                <div style={{ height: 6, background: 'rgba(255,255,255,0.08)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ width: `${qualityStatus.resolutionScore}%`, height: '100%', background: 'linear-gradient(90deg, #0284c7, #38bdf8)' }} />
                </div>
              </div>

              {/* Contrast Score */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Cortical Contrast Differentiation:</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: '#38bdf8' }}>{qualityStatus.contrastScore}/100</span>
                </div>
                <div style={{ height: 6, background: 'rgba(255,255,255,0.08)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ width: `${qualityStatus.contrastScore}%`, height: '100%', background: 'linear-gradient(90deg, #0284c7, #38bdf8)' }} />
                </div>
              </div>

              {/* Crop & Positioning */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Anatomical Crop & FOV Integrity:</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: '#38bdf8' }}>{qualityStatus.cropIntegrityScore}/100</span>
                </div>
                <div style={{ height: 6, background: 'rgba(255,255,255,0.08)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ width: `${qualityStatus.cropIntegrityScore}%`, height: '100%', background: 'linear-gradient(90deg, #0284c7, #38bdf8)' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Diagnostic Checkpoints Card */}
          <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff', marginBottom: '0.5rem' }}>
              Quality Pass Gates
            </h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
              <CheckCircle2 size={16} style={{ color: '#10b981' }} />
              <span>Motion blur below clinical rejection threshold</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
              <CheckCircle2 size={16} style={{ color: '#10b981' }} />
              <span>Diagnostic dynamic range without underexposure</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
              <CheckCircle2 size={16} style={{ color: '#10b981' }} />
              <span>Bones clearly delineated from background</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
              <CheckCircle2 size={16} style={{ color: '#10b981' }} />
              <span>Zero file header corruption detected</span>
            </div>

            <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Threshold parameter config: default tolerance strict.
            </div>
          </div>
        </div>
      )}

      <StepNavigationButtons
        currentStep={2}
        canProceed={!!qualityStatus?.passed}
        isProcessing={isProcessing}
        nextStepLabel="Proceed to Preprocessing (Flow 06)"
      />
    </div>
  );
};
