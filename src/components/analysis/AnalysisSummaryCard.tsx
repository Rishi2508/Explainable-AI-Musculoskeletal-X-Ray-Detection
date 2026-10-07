import React from 'react';
import { useAnalysis } from '../../context/AnalysisContext';
import { StatusBadge } from '../common/StatusBadge';
import { ShieldCheck, Tag, Crosshair } from 'lucide-react';

export const AnalysisSummaryCard: React.FC = () => {
  const {
    analysisId,
    originalImage,
    anatomy,
    projection,
    bodySide,
    prediction,
    confidence,
    evidenceStatus,
  } = useAnalysis();

  if (!originalImage) return null;

  return (
    <div
      className="glass-card"
      style={{
        padding: '1rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1.25rem',
        marginBottom: '1.5rem',
        background: 'rgba(15, 23, 42, 0.6)',
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 'var(--radius-sm)',
          overflow: 'hidden',
          background: '#04070e',
          border: '1px solid var(--border-subtle)',
          flexShrink: 0,
        }}
      >
        <img
          src={originalImage}
          alt="Study thumbnail"
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', minWidth: 140 }}>
        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          ANALYSIS CASE
        </div>
        <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
          {analysisId}
        </div>
      </div>

      <div style={{ height: 36, width: 1, background: 'var(--border-subtle)' }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap', flex: 1 }}>
        {anatomy && (
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
              <Tag size={11} /> ANATOMICAL ROUTE
            </div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#38bdf8' }}>
              {bodySide} {anatomy.toUpperCase()} ({projection})
            </div>
          </div>
        )}

        {prediction && (
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
              <Crosshair size={11} /> CLASSIFICATION
            </div>
            <StatusBadge status={prediction} confidence={confidence} />
          </div>
        )}

        {evidenceStatus && (
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
              <ShieldCheck size={11} /> EVIDENCE GATE
            </div>
            <span
              style={{
                fontSize: '0.75rem',
                fontFamily: 'var(--font-mono)',
                color: evidenceStatus.status === 'VERIFIED_CONSISTENT' ? '#34d399' : '#fb7185',
              }}
            >
              {evidenceStatus.status === 'VERIFIED_CONSISTENT' ? 'GATED & VERIFIED' : 'FLAGGED AUDIT'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
