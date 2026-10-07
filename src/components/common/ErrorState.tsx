import React from 'react';
import { AlertTriangle, RefreshCw, UserCheck } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  errorMessage: string;
  onRetry?: () => void;
  onRequestHumanReview?: () => void;
  errorCategory?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Processing Gate Triggered',
  errorMessage,
  onRetry,
  onRequestHumanReview,
  errorCategory = 'Pipeline Fail-Safe (Flow 16)',
}) => {
  return (
    <div
      className="glass-card animate-fade-in"
      style={{
        border: '1px solid rgba(244, 63, 94, 0.35)',
        background: 'rgba(244, 63, 94, 0.05)',
        padding: '2rem',
        borderRadius: 'var(--radius-lg)',
        margin: '1.5rem 0',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
        <div
          style={{
            background: 'rgba(244, 63, 94, 0.2)',
            color: '#f43f5e',
            padding: '0.75rem',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AlertTriangle size={24} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
            <h4 style={{ color: '#fda4af', fontSize: '1.1rem', fontWeight: 600 }}>{title}</h4>
            <span
              style={{
                fontSize: '0.7rem',
                fontFamily: 'var(--font-mono)',
                background: 'rgba(244, 63, 94, 0.15)',
                color: '#f43f5e',
                padding: '0.15rem 0.5rem',
                borderRadius: '4px',
                border: '1px solid rgba(244, 63, 94, 0.25)',
              }}
            >
              {errorCategory}
            </span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem', lineHeight: 1.5 }}>
            {errorMessage}
          </p>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem', borderLeft: '2px solid rgba(244, 63, 94, 0.4)', paddingLeft: '0.75rem' }}>
            <strong>Safety Posture Note:</strong> In accordance with clinical safety protocol, report generation has been suppressed until validated or routed to clinician audit.
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {onRetry && (
              <button className="btn-secondary" onClick={onRetry} style={{ fontSize: '0.85rem' }}>
                <RefreshCw size={14} /> Retry Step
              </button>
            )}
            {onRequestHumanReview && (
              <button className="btn-primary" onClick={onRequestHumanReview} style={{ fontSize: '0.85rem' }}>
                <UserCheck size={14} /> Route to Human Clinician Review
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
