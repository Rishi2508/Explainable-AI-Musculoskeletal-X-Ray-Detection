import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAnalysis } from '../../context/AnalysisContext';
import { useToast } from '../../context/ToastContext';
import { StepNavigationButtons } from '../../components/analysis/StepNavigationButtons';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PreliminaryBanner } from '../../components/common/PreliminaryBanner';
import {
  FileCheck2,
  Printer,
  Download,
  Save,
  UserCheck,
  Activity,
  Layers,
  ShieldAlert,
  Share2,
} from 'lucide-react';

export const Step11FinalReportPage: React.FC = () => {
  const {
    analysisId,
    originalImage,
    anatomy,
    projection,
    bodySide,
    prediction,
    confidence,
    explanation,
    structuredFindings,
    generatedReport,
    saveToHistory,
    reviewStatus,
  } = useAnalysis();

  const { showToast } = useToast();
  const navigate = useNavigate();
  const printRef = useRef<HTMLDivElement>(null);

  const handleSaveToHistory = async () => {
    await saveToHistory();
    showToast({
      type: 'success',
      title: 'Analysis Saved to History (Flow 17)',
      message: `Case ${analysisId} persisted with audit logs.`,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleProceedToReview = () => {
    navigate('/analysis/human-review');
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Step Header with Actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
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
              FLOW 14 — FINAL PRELIMINARY REPORT
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Case ID: {analysisId}</span>
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
            Step 11: Final Preliminary Evaluation Report
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Formatted clinical screening document. Explicitly labelled preliminary / AI-assisted, never a definitive autonomous diagnosis.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={handlePrint} className="btn-secondary" style={{ fontSize: '0.85rem' }}>
            <Printer size={16} /> Print / PDF
          </button>
          <button onClick={handleSaveToHistory} className="btn-secondary" style={{ fontSize: '0.85rem' }}>
            <Save size={16} /> Save Case (Flow 17)
          </button>
          <button onClick={handleProceedToReview} className="btn-primary" style={{ fontSize: '0.85rem' }}>
            <UserCheck size={16} /> Human Review (Flow 15)
          </button>
        </div>
      </div>

      <PreliminaryBanner />

      {/* Main Report Document Sheet */}
      <div
        ref={printRef}
        className="glass-card"
        style={{
          background: '#090f1d',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          padding: '2.5rem',
          borderRadius: 'var(--radius-lg)',
          boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.75rem',
        }}
      >
        {/* Document Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            borderBottom: '2px solid rgba(56, 189, 248, 0.2)',
            paddingBottom: '1.25rem',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: 4 }}>
              <Activity size={22} style={{ color: 'var(--accent-cyan)' }} />
              <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.01em' }}>
                EXPLAINABLE AI MUSCULOSKELETAL SCREENING REPORT
              </h1>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              DEPARTMENT OF MUSCULOSKELETAL RADIOLOGY · STANFORD MURA EVALUATION SUITE
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
              CASE ID: {analysisId}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              DATE: {new Date().toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* Case Demographics & Study Metadata Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '1rem',
            padding: '1rem',
            background: 'rgba(255, 255, 255, 0.02)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>ANATOMICAL REGION</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#fff', textTransform: 'capitalize' }}>
              {bodySide} {anatomy}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>PROJECTION VIEW</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#fff' }}>
              {projection} Radiograph
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>AI CLASSIFICATION</div>
            <div>
              {prediction ? <StatusBadge status={prediction} confidence={confidence} size="sm" /> : '—'}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>CLINICAL AUDIT STATUS</div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: reviewStatus.decision === 'ACCEPTED' ? '#34d399' : 'var(--text-secondary)' }}>
              {reviewStatus.decision === 'ACCEPTED' ? 'Clinician Approved' : 'Preliminary / Unreviewed'}
            </div>
          </div>
        </div>

        {/* Radiograph & Saliency Overlay Side-by-Side Panel */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>
              INPUT RADIOGRAPH ({projection} VIEW)
            </div>
            <div
              style={{
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                background: '#020617',
                border: '1px solid var(--border-subtle)',
                aspectRatio: '1/1',
              }}
            >
              {originalImage && (
                <img src={originalImage} alt="Input X-ray" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              )}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 600, marginBottom: 6 }}>
              NEURAL GRAD-CAM ATTENTION MAP
            </div>
            <div
              style={{
                position: 'relative',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                background: '#020617',
                border: '1px solid var(--border-subtle)',
                aspectRatio: '1/1',
              }}
            >
              {originalImage && (
                <img src={originalImage} alt="Radiograph Base" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              )}
              {explanation?.heatmapImageUrl && (
                <img
                  src={explanation.heatmapImageUrl}
                  alt="Heatmap"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    opacity: 0.65,
                    mixBlendMode: 'screen',
                  }}
                />
              )}
            </div>
          </div>
        </div>

        {/* Clinical Findings Text */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.35rem' }}>
              Preliminary Findings
            </h3>
            <ul style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {generatedReport?.findings.map((f, i) => (
                <li key={i} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {f}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.35rem' }}>
              Impression
            </h3>
            <div
              style={{
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(255, 255, 255, 0.03)',
                borderLeft: '4px solid #0ea5e9',
                fontSize: '0.9rem',
                color: '#fff',
                lineHeight: 1.5,
              }}
            >
              {reviewStatus.finalImpressionOverride || generatedReport?.impression}
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.35rem' }}>
              Recommendations & Clinical Safety Guidance
            </h3>
            <ul style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              {generatedReport?.recommendations.map((r, i) => (
                <li key={i} style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Mandatory Preliminary Disclaimer */}
        <div
          style={{
            borderTop: '1px solid rgba(245, 158, 11, 0.3)',
            paddingTop: '1rem',
            background: 'rgba(245, 158, 11, 0.05)',
            padding: '1rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid rgba(245, 158, 11, 0.25)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fbbf24', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>
            <ShieldAlert size={14} /> Mandatory Decision-Support Disclaimer
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
            <strong>PRELIMINARY / AI-ASSISTED OUTPUT:</strong> This examination summary was generated by a decision-support computer vision pipeline and verified Generative AI language model. It is not an autonomous diagnosis. MURA dataset limitations restrict findings to binary study-level classification. Must be reviewed, modified, or signed off by a credentialed clinician prior to medical intervention.
          </div>
        </div>
      </div>

      <StepNavigationButtons
        currentStep={11}
        canProceed={true}
        nextStepLabel="Proceed to Clinician Review (Flow 15)"
      />
    </div>
  );
};
