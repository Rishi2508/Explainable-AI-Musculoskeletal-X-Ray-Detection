import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  label?: string;
  subLabel?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  label = 'Processing...',
  subLabel,
  size = 'md',
}) => {
  const iconSize = size === 'sm' ? 18 : size === 'lg' ? 42 : 28;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2.5rem',
      gap: '0.75rem',
      textAlign: 'center',
    }}>
      <Loader2
        size={iconSize}
        style={{
          color: 'var(--accent-cyan)',
          animation: 'spin 1s linear infinite',
        }}
      />
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
      <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: size === 'sm' ? '0.85rem' : '1rem' }}>
        {label}
      </div>
      {subLabel && (
        <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)', maxWidth: 320 }}>
          {subLabel}
        </div>
      )}
    </div>
  );
};
