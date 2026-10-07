import React, { useEffect } from 'react';
import { useAnalysis } from '../../context/AnalysisContext';
import { StepNavigationButtons } from '../../components/analysis/StepNavigationButtons';
import { AnalysisSummaryCard } from '../../components/analysis/AnalysisSummaryCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { FileSpreadsheet, Code, CheckCircle2, ShieldCheck, Database } from 'lucide-react';

export const Step8FindingsPage: React.FC = () => {
  const {
    structuredFindings,
    runStructuredFindings,
    isProcessing,
  } = useAnalysis();

  useEffect(() => {
    if (!structuredFindings && !isProcessing) {
      runStructuredFindings();
    }
  }, [structuredFindings, isProcessing, runStructuredFindings]);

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
            FLOW 11 — STRUCTURED FINDINGS
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>CV / GenAI Boundary Layer</span>
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
          Step 8: Structured Clinical Finding Object
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          The rigid contract between computer vision output and language generation. Only verified schema elements can be passed forward to GenAI.
        </p>
      </div>

      <AnalysisSummaryCard />

      {isProcessing && <LoadingSpinner label="Constructing verified structured finding object..." subLabel="Binding computer vision features and evidence audit metadata" />}

      {structuredFindings && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Visual Finding Cards */}
          <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileSpreadsheet size={18} style={{ color: 'var(--accent-cyan)' }} />
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>Grounded Finding Elements</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Case Identifier:</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>{structuredFindings.caseId}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>MURA Anatomical Region:</span>
                <span style={{ fontWeight: 600, color: '#fff', textTransform: 'capitalize' }}>
                  {structuredFindings.bodySide} {structuredFindings.anatomicalRegion} ({structuredFindings.projection})
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Binary Abnormality Finding:</span>
                <span style={{ fontWeight: 700, color: structuredFindings.abnormalityStatus === 'Abnormal' ? '#fb7185' : '#34d399' }}>
                  {structuredFindings.abnormalityStatus}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Model Decision Certainty:</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: '#fff' }}>
                  {(structuredFindings.confidence * 100).toFixed(1)}%
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Evidence Verification Status:</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: '#34d399' }}>{structuredFindings.evidenceStatus}</span>
              </div>
            </div>

            <div
              style={{
                marginTop: 'auto',
                padding: '0.75rem',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255, 255, 255, 0.03)',
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                lineHeight: 1.4,
              }}
            >
              <strong>Dataset Scope Boundary:</strong> {structuredFindings.clinicalCaveat}
            </div>
          </div>

          {/* JSON Schema Representation Card */}
          <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Code size={16} style={{ color: 'var(--accent-indigo)' }} />
                <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff' }}>JSON Structured Finding Object</h3>
              </div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>schema: v1.0</span>
            </div>

            <pre
              style={{
                flex: 1,
                background: '#040711',
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.75rem',
                color: '#38bdf8',
                overflowX: 'auto',
                lineHeight: 1.5,
              }}
            >
              {JSON.stringify(structuredFindings, null, 2)}
            </pre>
          </div>
        </div>
      )}

      <StepNavigationButtons
        currentStep={8}
        canProceed={!!structuredFindings}
        isProcessing={isProcessing}
        nextStepLabel="Proceed to GenAI Report (Flow 12)"
      />
    </div>
  );
};
