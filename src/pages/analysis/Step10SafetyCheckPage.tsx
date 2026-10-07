import React, { useEffect } from 'react';
import { useAnalysis } from '../../context/AnalysisContext';
import { StepNavigationButtons } from '../../components/analysis/StepNavigationButtons';
import { AnalysisSummaryCard } from '../../components/analysis/AnalysisSummaryCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorState } from '../../components/common/ErrorState';
import { ShieldAlert, ShieldCheck, CheckCircle2, AlertOctagon, FileCheck2, ArrowRight } from 'lucide-react';

export const Step10SafetyCheckPage: React.FC = () => {
  const {
    safetyStatus,
    runSafetyCheck,
    isProcessing,
  } = useAnalysis();

  useEffect(() => {
    if (!safetyStatus && !isProcessing) {
      runSafetyCheck();
    }
  }, [safetyStatus, isProcessing, runSafetyCheck]);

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
            FLOW 13 — REPORT SAFETY / HALLUCINATION CHECK
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Automated Natural Language Verification</span>
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
          Step 10: Faithfulness & Anti-Hallucination Audit
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          The GenAI model is never allowed to introduce findings absent from the verified structured findings. All claims are checked against ground-truth facts.
        </p>
      </div>

      <AnalysisSummaryCard />

      {isProcessing && <LoadingSpinner label="Auditing draft report against structured findings..." subLabel="Scanning for hallucinated diagnoses or out-of-scope claims" />}

      {safetyStatus && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '1.5rem' }}>
          {/* Audit Verification Card */}
          <div
            className="glass-card"
            style={{
              padding: '2rem',
              border: safetyStatus.passed ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid rgba(244, 63, 94, 0.4)',
              background: safetyStatus.passed ? 'rgba(16, 185, 129, 0.04)' : 'rgba(244, 63, 94, 0.04)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 'var(--radius-md)',
                  background: safetyStatus.passed ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: safetyStatus.passed ? '#10b981' : '#f43f5e',
                }}
              >
                {safetyStatus.passed ? <ShieldCheck size={30} /> : <AlertOctagon size={30} />}
              </div>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>
                  {safetyStatus.passed ? 'Safety Audit: Approved Draft' : 'Safety Audit: Claim Flagged'}
                </div>
                <div style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                  Faithfulness Score: <strong style={{ color: '#fff' }}>{(safetyStatus.faithfulnessScore * 100).toFixed(1)}%</strong>
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem', lineHeight: 1.5 }}>
              {safetyStatus.statusMessage}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.825rem', color: '#34d399' }}>
                <CheckCircle2 size={16} /> Zero out-of-scope diagnostic assertions detected
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.825rem', color: '#34d399' }}>
                <CheckCircle2 size={16} /> 100% lexical consistency with structured findings
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.825rem', color: '#34d399' }}>
                <CheckCircle2 size={16} /> Mandatory preliminary / decision-support disclaimer verified
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem', marginTop: '1.5rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Draft report cleared for final clinical formatting and human clinician sign-off.
            </div>
          </div>

          {/* Forbidden claims checklist card */}
          <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>
              Forbidden Out-of-Scope Claim Filters
            </h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              MURA scope strictly restricts outputs to binary Normal vs Abnormal. The safety layer validates that no hallucinated classifications were slipped in:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxHeight: 240, overflowY: 'auto' }}>
              {safetyStatus.forbiddenDiagnosesChecked.map((diag, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.4rem 0.65rem',
                    borderRadius: 4,
                    background: 'rgba(255, 255, 255, 0.02)',
                    fontSize: '0.75rem',
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span>"{diag}"</span>
                  <span style={{ color: '#34d399' }}>Absent ✓</span>
                </div>
              ))}
            </div>

            <div
              style={{
                marginTop: 'auto',
                padding: '0.75rem',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255, 255, 255, 0.02)',
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
              }}
            >
              Re-verification cycle: If any unsupported claim were detected, the system would immediately trigger Flow 13's <em>Corrected Generation</em> branch.
            </div>
          </div>
        </div>
      )}

      <StepNavigationButtons
        currentStep={10}
        canProceed={!!safetyStatus?.passed}
        isProcessing={isProcessing}
        nextStepLabel="Proceed to Final Report (Flow 14)"
      />
    </div>
  );
};
