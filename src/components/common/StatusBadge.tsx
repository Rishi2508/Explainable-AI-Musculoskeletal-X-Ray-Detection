import React from 'react';
import { AbnormalityPrediction } from '../../types/analysis';
import { CheckCircle2, AlertOctagon } from 'lucide-react';

interface StatusBadgeProps {
  status: AbnormalityPrediction | string;
  confidence?: number | null;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, confidence, size = 'md' }) => {
  const isAbnormal = status === 'Abnormal';
  const isNormal = status === 'Normal';

  const badgeClass = isAbnormal ? 'badge-abnormal' : isNormal ? 'badge-normal' : 'badge-cyan';

  const fontSize = size === 'sm' ? '0.7rem' : size === 'lg' ? '0.9rem' : '0.8rem';
  const padding = size === 'sm' ? '0.15rem 0.45rem' : size === 'lg' ? '0.4rem 0.9rem' : '0.25rem 0.65rem';

  return (
    <span
      className={`badge ${badgeClass}`}
      style={{ fontSize, padding, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
    >
      {isAbnormal ? <AlertOctagon size={12} /> : isNormal ? <CheckCircle2 size={12} /> : null}
      <span>{status}</span>
      {typeof confidence === 'number' && (
        <span style={{ opacity: 0.85, fontWeight: 500, fontFamily: 'var(--font-mono)' }}>
          ({(confidence * 100).toFixed(1)}%)
        </span>
      )}
    </span>
  );
};
