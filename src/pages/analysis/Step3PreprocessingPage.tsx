import React, { useEffect, useState } from 'react';
import { useAnalysis } from '../../context/AnalysisContext';
import { StepNavigationButtons } from '../../components/analysis/StepNavigationButtons';
import { AnalysisSummaryCard } from '../../components/analysis/AnalysisSummaryCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Cpu, CheckCircle2, Sliders, ToggleLeft, ToggleRight, Layers } from 'lucide-react';

export const Step3PreprocessingPage: React.FC = () => {
  const {
    originalImage,
    preprocessingStatus,
    runPreprocessing,
    isProcessing,
  } = useAnalysis();

  const [claheEnabled, setClaheEnabled] = useState(true);
  const [denoiseEnabled, setDenoiseEnabled] = useState(true);

  useEffect(() => {
    if (originalImage && !preprocessingStatus && !isProcessing) {
      runPreprocessing(claheEnabled, denoiseEnabled);
    }
  }, [originalImage, preprocessingStatus, isProcessing, runPreprocessing, claheEnabled, denoiseEnabled]);

  const handleReapply = () => {
    runPreprocessing(claheEnabled, denoiseEnabled);
  };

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
            FLOW 06 — IMAGE PREPROCESSING PIPELINE
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Model-Ready Tensor Artifact</span>
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
          Step 3: Standardization & Neural Tensor Assembly
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Transforming clinical radiograph pixels through grayscale replication, bicubic resampling, zero-mean normalization, and CLAHE.
        </p>
      </div>

      <AnalysisSummaryCard />

      {isProcessing && <LoadingSpinner label="Compiling preprocessed model tensor..." subLabel="Applying intensity standardization and CLAHE equalization" />}

      {/* Preprocessing Pipeline Steps */}
      {preprocessingStatus && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '1.5rem' }}>
          {/* Steps List */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Cpu size={18} style={{ color: 'var(--accent-cyan)' }} />
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>Preprocessing Sequence</h3>
              </div>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontFamily: 'var(--font-mono)',
                  color: '#34d399',
                  background: 'rgba(16, 185, 129, 0.1)',
                  padding: '0.2rem 0.5rem',
                  borderRadius: 4,
                }}
              >
                {preprocessingStatus.tensorShape}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {preprocessingStatus.steps.map((st, i) => (
                <div
                  key={st.name}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      background: st.status === 'completed' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                      color: st.status === 'completed' ? '#34d399' : 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      flexShrink: 0,
                    }}
                  >
                    {st.status === 'completed' ? '✓' : i + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>{st.name}</span>
                      <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                        {st.configValue}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                      {st.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Configurable Knobs & Artifact Compare */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Options card */}
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', marginBottom: '1rem' }}>
                Configurable Pipeline Switches
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>CLAHE Contrast Enhancer</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Adaptive histogram local equalization</div>
                  </div>
                  <button
                    onClick={() => {
                      setClaheEnabled(!claheEnabled);
                    }}
                    style={{ color: claheEnabled ? 'var(--accent-cyan)' : 'var(--text-muted)', display: 'flex' }}
                  >
                    {claheEnabled ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>Median Noise Filter</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Edge-preserving high-frequency smoother</div>
                  </div>
                  <button
                    onClick={() => {
                      setDenoiseEnabled(!denoiseEnabled);
                    }}
                    style={{ color: denoiseEnabled ? 'var(--accent-cyan)' : 'var(--text-muted)', display: 'flex' }}
                  >
                    {denoiseEnabled ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
                  </button>
                </div>

                <button
                  className="btn-secondary"
                  onClick={handleReapply}
                  style={{ marginTop: '0.5rem', fontSize: '0.8rem', width: '100%' }}
                >
                  <Sliders size={14} /> Recompute Model Tensor
                </button>
              </div>
            </div>

            {/* Preprocessed Artifact Card */}
            <div className="glass-card" style={{ padding: '1.25rem', textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent-cyan)', marginBottom: '0.5rem' }}>
                MODEL-READY ARTIFACT (EXPLICITLY DISTINCT)
              </div>
              <div
                style={{
                  width: 140,
                  height: 140,
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  background: '#020617',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  margin: '0 auto',
                  filter: 'contrast(1.1) brightness(1.05)',
                }}
              >
                <img
                  src={originalImage}
                  alt="Preprocessed Tensor"
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', fontFamily: 'var(--font-mono)' }}>
                Matrix: 512×512 · Channels: 3 (float32)
              </div>
            </div>
          </div>
        </div>
      )}

      <StepNavigationButtons
        currentStep={3}
        canProceed={!!preprocessingStatus?.completed}
        isProcessing={isProcessing}
        nextStepLabel="Proceed to Anatomical Routing (Flow 07)"
      />
    </div>
  );
};
