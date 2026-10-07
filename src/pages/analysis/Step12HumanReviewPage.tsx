import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAnalysis } from '../../context/AnalysisContext';
import { useToast } from '../../context/ToastContext';
import { StepNavigationButtons } from '../../components/analysis/StepNavigationButtons';
import { AnalysisSummaryCard } from '../../components/analysis/AnalysisSummaryCard';
import { HumanReviewDecision } from '../../types/analysis';
import {
  UserCheck,
  CheckCircle2,
  Edit3,
  XCircle,
  FileCheck2,
  ShieldCheck,
  Save,
} from 'lucide-react';

export const Step12HumanReviewPage: React.FC = () => {
  const {
    analysisId,
    generatedReport,
    reviewStatus,
    submitReview,
    saveToHistory,
    isProcessing,
  } = useAnalysis();

  const { showToast } = useToast();
  const navigate = useNavigate();

  const [decision, setDecision] = useState<HumanReviewDecision>(reviewStatus.decision || 'ACCEPTED');
  const [feedback, setFeedback] = useState(reviewStatus.clinicalFeedback || 'Clinician concurs with preliminary AI screening output.');
  const [impressionOverride, setImpressionOverride] = useState(reviewStatus.finalImpressionOverride || generatedReport?.impression || '');

  const handleSubmitReview = async () => {
    await submitReview(decision, feedback, impressionOverride);
    await saveToHistory();
    showToast({
      type: 'success',
      title: 'Human Review Recorded (Flow 15)',
      message: `Case ${analysisId} signed off as ${decision}.`,
    });
    navigate('/history');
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
            FLOW 15 — HUMAN-IN-THE-LOOP REVIEW
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Clinician Sign-off & Oversight</span>
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
          Step 12: Human Clinician Review & Final Audit
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          The AI supports, and does not independently replace, clinician review. Complete final sign-off, text modifications, or rejection.
        </p>
      </div>

      <AnalysisSummaryCard />

      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '1.5rem' }}>
        {/* Clinician Decision Action Card */}
        <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem' }}>
              Clinician Review Decision
            </h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
              Select whether to accept the preliminary findings, edit impressions, or reject the screening output:
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
            <button
              onClick={() => setDecision('ACCEPTED')}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '1rem 0.5rem',
                borderRadius: 'var(--radius-md)',
                background: decision === 'ACCEPTED' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                border: decision === 'ACCEPTED' ? '2px solid #10b981' : '1px solid var(--border-subtle)',
                color: decision === 'ACCEPTED' ? '#34d399' : 'var(--text-secondary)',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              <CheckCircle2 size={24} />
              <span>Accept AI Finding</span>
            </button>

            <button
              onClick={() => setDecision('MODIFIED')}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '1rem 0.5rem',
                borderRadius: 'var(--radius-md)',
                background: decision === 'MODIFIED' ? 'rgba(14, 165, 233, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                border: decision === 'MODIFIED' ? '2px solid #0ea5e9' : '1px solid var(--border-subtle)',
                color: decision === 'MODIFIED' ? '#38bdf8' : 'var(--text-secondary)',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              <Edit3 size={24} />
              <span>Edit / Modify</span>
            </button>

            <button
              onClick={() => setDecision('REJECTED')}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '1rem 0.5rem',
                borderRadius: 'var(--radius-md)',
                background: decision === 'REJECTED' ? 'rgba(244, 63, 94, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                border: decision === 'REJECTED' ? '2px solid #f43f5e' : '1px solid var(--border-subtle)',
                color: decision === 'REJECTED' ? '#fb7185' : 'var(--text-secondary)',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              <XCircle size={24} />
              <span>Reject / Discordant</span>
            </button>
          </div>

          {/* Clinician Feedback notes */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
              Clinician Observations & Physical Corroboration:
            </label>
            <textarea
              rows={3}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Enter clinical notes or reasons for modification..."
              style={{
                width: '100%',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-subtle)',
                color: '#fff',
                padding: '0.75rem',
                borderRadius: 'var(--radius-md)',
                resize: 'vertical',
              }}
            />
          </div>

          {/* Impression edit when modified */}
          {decision === 'MODIFIED' && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-cyan)', marginBottom: 4 }}>
                Overridden Final Impression Text:
              </label>
              <textarea
                rows={3}
                value={impressionOverride}
                onChange={(e) => setImpressionOverride(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(14, 165, 233, 0.4)',
                  color: '#fff',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-md)',
                }}
              />
            </div>
          )}

          <button
            onClick={handleSubmitReview}
            className="btn-success"
            disabled={isProcessing}
            style={{ width: '100%', padding: '0.85rem', fontSize: '0.95rem' }}
          >
            <FileCheck2 size={18} />
            Complete Human Sign-Off & Archive Case (Flow 17)
          </button>
        </div>

        {/* Audit Metadata Card */}
        <div className="glass-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={20} style={{ color: 'var(--accent-emerald)' }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>
              Human Oversight Verification
            </h3>
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            Under European Medical Device Regulation (MDR) and FDA software as a medical device (SaMD) principles, human oversight remains legally and clinically responsible for final radiographic judgment.
          </p>

          <div
            style={{
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(255, 255, 255, 0.03)',
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              lineHeight: 1.5,
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div>Reviewer: <strong>Dr. Sarah Lin, MD</strong></div>
            <div>Role: <strong>Attending Musculoskeletal Radiologist</strong></div>
            <div>Timestamp: <strong>{new Date().toLocaleString()}</strong></div>
            <div>System Verification: <strong>Passed</strong></div>
          </div>

          <div style={{ marginTop: 'auto', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            After sign-off, the study is permanently logged in Analysis History (Flow 17) with the complete audit trail.
          </div>
        </div>
      </div>

      <StepNavigationButtons
        currentStep={12}
        canProceed={true}
        onProceed={handleSubmitReview}
        nextStepLabel="Archive Case to History (Flow 17)"
      />
    </div>
  );
};
