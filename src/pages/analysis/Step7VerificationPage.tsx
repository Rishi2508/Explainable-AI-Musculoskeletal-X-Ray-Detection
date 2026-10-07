import React, { useEffect } from 'react';
import { useAnalysis } from '../../context/AnalysisContext';
import { StepNavigationButtons } from '../../components/analysis/StepNavigationButtons';
import { AnalysisSummaryCard } from '../../components/analysis/AnalysisSummaryCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ShieldCheck, ShieldAlert, CheckCircle2, AlertTriangle, FileLock } from 'lucide-react';

export const Step7VerificationPage: React.FC = () => {
  const {
    evidenceStatus,
    runEvidenceVerification,
    isProcessing,
  } = useAnalysis();

  useEffect(() => {
    if (!evidenceStatus && !isProcessing) {
      runEvidenceVerification();
    }
  }, [evidenceStatus, isProcessing, runEvidenceVerification]);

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
            FLOW 10 — EVIDENCE VERIFICATION GATE
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Safety-Critical Barrier</span>
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
          Step 7: Saliency-to-Prediction Consistency Audit
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Safety-critical gate: prevents ungrounded predictions from reaching the Generative AI report generator without evidence verification.
        </p>
      </div>

      <AnalysisSummaryCard />

      {isProcessing && <LoadingSpinner label="Auditing spatial evidence consistency..." subLabel="Testing neural attention alignment against anatomical boundaries" />}

      {evidenceStatus && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '1.5rem' }}>
          {/* Gate Verification Result */}
          <div
            className="glass-card"
            style={{
              padding: '2rem',
              border: evidenceStatus.passedSafetyGate
                ? '1px solid rgba(16, 185, 129, 0.4)'
                : '1px solid rgba(244, 63, 94, 0.4)',
              background: evidenceStatus.passedSafetyGate
                ? 'rgba(16, 185, 129, 0.04)'
                : 'rgba(244, 63, 94, 0.04)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 'var(--radius-md)',
                  background: evidenceStatus.passedSafetyGate ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: evidenceStatus.passedSafetyGate ? '#10b981' : '#f43f5e',
                }}
              >
                {evidenceStatus.passedSafetyGate ? <ShieldCheck size={28} /> : <ShieldAlert size={28} />}
              </div>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>
                  {evidenceStatus.passedSafetyGate ? 'Evidence Consistency Verified' : 'Evidence Discrepancy Flagged'}
                </div>
                <div style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                  Consistency Score: <strong style={{ color: '#fff' }}>{(evidenceStatus.consistencyScore * 100).toFixed(1)}%</strong>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.5rem' }}>
              {evidenceStatus.verificationNotes.map((note, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <CheckCircle2 size={16} style={{ color: '#10b981', flexShrink: 0, marginTop: 2 }} />
                  <span>{note}</span>
                </div>
              ))}
            </div>

            <div
              style={{
                borderTop: '1px solid var(--border-subtle)',
                paddingTop: '1rem',
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
              }}
            >
              Gate Status: <strong>{evidenceStatus.status}</strong>. Report generation prompt synthesis permitted.
            </div>
          </div>

          {/* Safety Gate Blueprint Context */}
          <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>
              Why Evidence Verification Matters
            </h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              In clinical AI applications, convolutional models can sometimes predict an abnormality based on spurious artifacts (e.g. radiological lead markers, patient clothing, edge glare) rather than genuine skeletal features.
            </p>
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                padding: '0.85rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
                lineHeight: 1.4,
              }}
            >
              <strong>Flow 10 Safety Invariant:</strong> If the neural attention hotspot fails to coincide with verified osseous structures, the study is immediately flagged and prevented from automated GenAI narrative generation.
            </div>
          </div>
        </div>
      )}

      <StepNavigationButtons
        currentStep={7}
        canProceed={!!evidenceStatus?.passedSafetyGate}
        isProcessing={isProcessing}
        nextStepLabel="Proceed to Structured Findings (Flow 11)"
      />
    </div>
  );
};
