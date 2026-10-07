import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileQuestion, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '5rem 1rem',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          background: 'rgba(244, 63, 94, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#f43f5e',
          marginBottom: '1rem',
        }}
      >
        <FileQuestion size={32} />
      </div>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff' }}>Route Not Found (404)</h2>
      <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', maxWidth: 400, marginTop: '0.5rem', marginBottom: '1.5rem' }}>
        The requested clinical view does not exist in the master routing system.
      </p>
      <button onClick={() => navigate('/dashboard')} className="btn-primary" style={{ fontSize: '0.85rem' }}>
        <ArrowLeft size={16} /> Return to System Dashboard
      </button>
    </div>
  );
};
