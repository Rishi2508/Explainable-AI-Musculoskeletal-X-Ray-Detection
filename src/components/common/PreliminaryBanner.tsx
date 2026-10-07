import React from 'react';
import { ShieldAlert } from 'lucide-react';

interface PreliminaryBannerProps {
  compact?: boolean;
}

export const PreliminaryBanner: React.FC<PreliminaryBannerProps> = ({ compact = false }) => {
  if (compact) {
    return (
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          background: 'rgba(245, 158, 11, 0.12)',
          border: '1px solid rgba(245, 158, 11, 0.3)',
          color: '#fbbf24',
          padding: '0.2rem 0.6rem',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.72rem',
          fontWeight: 600,
          letterSpacing: '0.03em',
          textTransform: 'uppercase',
        }}
      >
        <ShieldAlert size={12} />
        <span>Preliminary / AI-Assisted Output</span>
      </div>
    );
  }

  return (
    <div
      style={{
        background: 'linear-gradient(90deg, rgba(245, 158, 11, 0.12), rgba(245, 158, 11, 0.05))',
        border: '1px solid rgba(245, 158, 11, 0.35)',
        borderLeft: '4px solid #f59e0b',
        borderRadius: 'var(--radius-md)',
        padding: '0.75rem 1rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        margin: '1rem 0',
      }}
    >
      <div style={{ color: '#f59e0b', display: 'flex' }}>
        <ShieldAlert size={20} />
      </div>
      <div style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
        <strong style={{ color: '#fcd34d', textTransform: 'uppercase', letterSpacing: '0.02em' }}>
          Clinical Decision Support Notice:
        </strong>{' '}
        This software provides preliminary study-level AI screening assistance across MURA dataset boundaries (wrist, elbow, finger, forearm, hand, humerus, shoulder). It is <strong>NOT</strong> an autonomous clinical diagnosis. A qualified radiologist or physician must review and approve all outputs.
      </div>
    </div>
  );
};
