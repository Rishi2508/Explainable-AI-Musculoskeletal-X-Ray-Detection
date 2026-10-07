import React, { useEffect, useState } from 'react';
import { useAnalysis } from '../../context/AnalysisContext';
import { StepNavigationButtons } from '../../components/analysis/StepNavigationButtons';
import { AnalysisSummaryCard } from '../../components/analysis/AnalysisSummaryCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { PreliminaryBanner } from '../../components/common/PreliminaryBanner';
import { FileText, Sparkles, AlertTriangle, ShieldCheck, Terminal, Check } from 'lucide-react';

export const Step9GenAiReportPage: React.FC = () => {
  const {
    generatedReport,
    runReportGeneration,
    isProcessing,
  } = useAnalysis();

  const [clinicalContext, setClinicalContext] = useState('');

  useEffect(() => {
    if (!generatedReport && !isProcessing) {
      runReportGeneration(clinicalContext);
    }
  }, [generatedReport, isProcessing, runReportGeneration, clinicalContext]);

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
            FLOW 12 — GENERATIVE AI REPORT GENERATION
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Constrained Language Synthesis</span>
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
          Step 9: Synthesis of Preliminary Clinical Narrative
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          GenAI converts verified structured findings into standard radiological language. It never interprets raw image pixels directly.
        </p>
      </div>

      <AnalysisSummaryCard />

      {isProcessing && <LoadingSpinner label="Synthesizing constrained clinical draft..." subLabel="Applying temperature=0.1 medical reporting prompt template" />}

      {/* Critical Architecture Principle Card from Flow 12 */}
      <div
        className="glass-card"
        style={{
          padding: '1.25rem',
          background: 'rgba(14, 165, 233, 0.05)',
          border: '1px solid rgba(14, 165, 233, 0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ShieldCheck size={22} style={{ color: 'var(--accent-cyan)' }} />
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>
              Architectural Safety Guardrail: Grounded Data Pipeline
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Raw X-Ray pixels are strictly quarantined from the LLM. Only verified Structured Finding objects enter prompt generation.
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
          <span style={{ color: '#34d399', background: 'rgba(16, 185, 129, 0.1)', padding: '0.2rem 0.5rem', borderRadius: 4 }}>
            CORRECT: X-Ray → CV Model → Structured Finding → LLM
          </span>
        </div>
      </div>

      {generatedReport && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '1.5rem' }}>
          {/* Draft Narrative Preview Card */}
          <div className="glass-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={18} style={{ color: 'var(--accent-cyan)' }} />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff' }}>
                  {generatedReport.reportTitle}
                </h3>
              </div>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--accent-amber)',
                  background: 'rgba(245, 158, 11, 0.1)',
                  padding: '0.2rem 0.5rem',
                  borderRadius: 4,
                  border: '1px solid rgba(245, 158, 11, 0.25)',
                }}
              >
                DRAFT / UNVERIFIED
              </span>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>CLINICAL INDICATION</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                {generatedReport.clinicalIndication}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>STUDY TECHNIQUE</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                {generatedReport.studyTechnique}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>
                STRUCTURED FINDINGS SUMMARY
              </div>
              <ul style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {generatedReport.findings.map((f, i) => (
                  <li key={i} style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>IMPRESSION</div>
              <div
                style={{
                  fontSize: '0.9rem',
                  color: '#fff',
                  fontWeight: 600,
                  marginTop: 4,
                  padding: '0.75rem',
                  background: 'rgba(255, 255, 255, 0.03)',
                  borderRadius: 'var(--radius-sm)',
                  borderLeft: '3px solid var(--accent-cyan)',
                }}
              >
                {generatedReport.impression}
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.85rem' }}>
              <div style={{ fontSize: '0.72rem', color: '#fbbf24', fontStyle: 'italic' }}>
                {generatedReport.disclaimer}
              </div>
            </div>
          </div>

          {/* Prompt Architecture & Synthesis Controls */}
          <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Terminal size={16} style={{ color: 'var(--accent-indigo)' }} />
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff' }}>Prompt Engineering Metadata</h4>
            </div>

            <div
              style={{
                background: '#040711',
                padding: '0.85rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.78rem',
                color: '#94a3b8',
                fontFamily: 'var(--font-mono)',
                lineHeight: 1.5,
                border: '1px solid var(--border-subtle)',
              }}
            >
              {generatedReport.generationPromptSummary}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Sampling Temperature:</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: '#fff' }}>{generatedReport.temperature} (Greedy / Deterministic)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Lexical Strictness:</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: '#34d399' }}>Active (No Out-of-Vocabulary Hallucinations)</span>
              </div>
            </div>

            <div
              style={{
                marginTop: 'auto',
                padding: '0.85rem',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-subtle)',
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
              }}
            >
              <strong>Next Stage (Flow 13):</strong> The draft above will undergo an automated factual consistency and hallucination verification check before finalization.
            </div>
          </div>
        </div>
      )}

      <StepNavigationButtons
        currentStep={9}
        canProceed={!!generatedReport}
        isProcessing={isProcessing}
        nextStepLabel="Proceed to Safety Check (Flow 13)"
      />
    </div>
  );
};
