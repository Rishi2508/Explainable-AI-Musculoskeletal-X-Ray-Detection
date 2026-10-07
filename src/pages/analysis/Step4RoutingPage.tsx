import React, { useEffect, useState } from 'react';
import { useAnalysis } from '../../context/AnalysisContext';
import { StepNavigationButtons } from '../../components/analysis/StepNavigationButtons';
import { AnalysisSummaryCard } from '../../components/analysis/AnalysisSummaryCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import {
  MuraAnatomyRegion,
  RadiographicProjection,
  BodySide,
} from '../../types/analysis';
import {
  Compass,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Cpu,
  Layers,
} from 'lucide-react';

export const Step4RoutingPage: React.FC = () => {
  const {
    originalImage,
    routingResult,
    anatomy,
    projection,
    bodySide,
    runRouting,
    isProcessing,
  } = useAnalysis();

  const [selectedAnatomy, setSelectedAnatomy] = useState<MuraAnatomyRegion>(anatomy || 'wrist');
  const [selectedProjection, setSelectedProjection] = useState<RadiographicProjection>(projection || 'PA');
  const [selectedSide, setSelectedSide] = useState<BodySide>(bodySide || 'Right');
  const [manualConfirmed, setManualConfirmed] = useState(false);

  useEffect(() => {
    if (originalImage && !routingResult && !isProcessing) {
      runRouting();
    }
  }, [originalImage, routingResult, isProcessing, runRouting]);

  useEffect(() => {
    if (routingResult) {
      setSelectedAnatomy(routingResult.detectedRegion);
      setSelectedProjection(routingResult.detectedProjection);
      setSelectedSide(routingResult.detectedSide);
    }
  }, [routingResult]);

  const handleApplyOverride = () => {
    runRouting({
      anatomy: selectedAnatomy,
      projection: selectedProjection,
      bodySide: selectedSide,
    });
    setManualConfirmed(true);
  };

  const muraRegions: MuraAnatomyRegion[] = ['wrist', 'elbow', 'finger', 'forearm', 'hand', 'humerus', 'shoulder'];
  const projections: RadiographicProjection[] = ['PA', 'AP', 'Lateral', 'Oblique'];
  const sides: BodySide[] = ['Right', 'Left', 'Bilateral', 'Unspecified'];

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
            FLOW 07 — ANATOMY / PROJECTION / BODY-SIDE ROUTING
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>MURA Backbone Dispatch</span>
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
          Step 4: Anatomical Classification & Model Routing
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Identifying the anatomical region, projection angle, and body-side to dispatch to the corresponding calibrated vision pipeline.
        </p>
      </div>

      <AnalysisSummaryCard />

      {isProcessing && <LoadingSpinner label="Classifying anatomical region & projection..." subLabel="Executing multi-region routing discriminator" />}

      {routingResult && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '1.5rem' }}>
          {/* Detected routing card */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Compass size={18} style={{ color: 'var(--accent-cyan)' }} />
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>Automated Routing Identification</h3>
              </div>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontFamily: 'var(--font-mono)',
                  color: '#34d399',
                  background: 'rgba(16, 185, 129, 0.1)',
                  padding: '0.2rem 0.6rem',
                  borderRadius: 4,
                }}
              >
                High Confidence ({(routingResult.regionConfidence * 100).toFixed(1)}%)
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '1rem',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>MURA REGION</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#38bdf8', textTransform: 'capitalize' }}>
                    {routingResult.detectedRegion}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                    Conf: {(routingResult.regionConfidence * 100).toFixed(1)}%
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>PROJECTION</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>
                    {routingResult.detectedProjection}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                    Conf: {(routingResult.projectionConfidence * 100).toFixed(1)}%
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>LATERALITY</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>
                    {routingResult.detectedSide}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                    Conf: {(routingResult.sideConfidence * 100).toFixed(1)}%
                  </div>
                </div>
              </div>

              {/* Target Vision Backbone selected */}
              <div
                style={{
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(14, 165, 233, 0.08)',
                  border: '1px solid rgba(14, 165, 233, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                }}
              >
                <Cpu size={20} style={{ color: 'var(--accent-cyan)' }} />
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DISPATCHED MODEL PIPELINE</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff', fontFamily: 'var(--font-mono)' }}>
                    {routingResult.selectedPipelineModel}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Fallback Decision: Manual Clinician Confirmation */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <HelpCircle size={18} style={{ color: 'var(--accent-amber)' }} />
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>
                Flow 07 Fallback / Manual Confirmation
              </h3>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              If auto-detection requires verification or clinician override is preferred, select the target region below:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                  Anatomical Region (MURA):
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                  {muraRegions.map((r) => (
                    <button
                      key={r}
                      onClick={() => setSelectedAnatomy(r)}
                      style={{
                        padding: '0.35rem 0.65rem',
                        fontSize: '0.75rem',
                        borderRadius: 4,
                        textTransform: 'capitalize',
                        background: selectedAnatomy === r ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.05)',
                        color: selectedAnatomy === r ? '#000' : 'var(--text-secondary)',
                        fontWeight: selectedAnatomy === r ? 700 : 500,
                      }}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                    Projection:
                  </label>
                  <select
                    value={selectedProjection}
                    onChange={(e) => setSelectedProjection(e.target.value as RadiographicProjection)}
                    style={{
                      width: '100%',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid var(--border-subtle)',
                      color: '#fff',
                      padding: '0.4rem 0.65rem',
                      borderRadius: 4,
                    }}
                  >
                    {projections.map((p) => (
                      <option key={p} value={p} style={{ background: '#0f172a' }}>{p}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                    Laterality / Side:
                  </label>
                  <select
                    value={selectedSide}
                    onChange={(e) => setSelectedSide(e.target.value as BodySide)}
                    style={{
                      width: '100%',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid var(--border-subtle)',
                      color: '#fff',
                      padding: '0.4rem 0.65rem',
                      borderRadius: 4,
                    }}
                  >
                    {sides.map((s) => (
                      <option key={s} value={s} style={{ background: '#0f172a' }}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                onClick={handleApplyOverride}
                className="btn-secondary"
                style={{ fontSize: '0.825rem', marginTop: '0.5rem', width: '100%' }}
              >
                Confirm / Apply Anatomical Routing
              </button>
            </div>
          </div>
        </div>
      )}

      <StepNavigationButtons
        currentStep={4}
        canProceed={!!anatomy}
        isProcessing={isProcessing}
        nextStepLabel="Proceed to Vision Inference (Flow 08)"
      />
    </div>
  );
};
