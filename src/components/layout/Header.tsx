import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAnalysis } from '../../context/AnalysisContext';
import { useToast } from '../../context/ToastContext';
import { PreliminaryBanner } from '../common/PreliminaryBanner';
import { Activity, PlusCircle, RotateCcw, Map, User as UserIcon, Clock } from 'lucide-react';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, triggerSessionExpiry } = useAuth();
  const { analysisId, resetAnalysis } = useAnalysis();
  const { showToast } = useToast();

  const handleStartNew = () => {
    resetAnalysis();
    navigate('/analysis/upload');
  };

  const handleSimulateExpiry = () => {
    triggerSessionExpiry();
    showToast({
      type: 'warning',
      title: 'Session Timeout Triggered (Flow 02)',
      message: 'Simulated credential expiration. Safe workflow state preserved.',
    });
    navigate('/login', { state: { from: location, expired: true } });
  };

  return (
    <header
      style={{
        height: 'var(--header-height)',
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1.5rem',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
    >
      {/* Brand & Context */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div
          onClick={() => navigate('/dashboard')}
          style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer' }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, #0284c7, #06b6d4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              boxShadow: '0 0 12px rgba(6, 182, 212, 0.35)',
            }}
          >
            <Activity size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, letterSpacing: '-0.01em', color: '#fff' }}>
              MSK <span style={{ color: 'var(--accent-cyan)' }}>Explainable XAI</span>
            </div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              DECISION-SUPPORT PLATFORM
            </div>
          </div>
        </div>

        <div style={{ height: 24, width: 1, background: 'var(--border-subtle)' }} />

        {/* MURA scope tag */}
        <span
          style={{
            fontSize: '0.72rem',
            padding: '0.2rem 0.5rem',
            borderRadius: '4px',
            background: 'rgba(56, 189, 248, 0.1)',
            color: '#38bdf8',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          MURA SCOPE: 7 REGIONS
        </span>

        {/* Mandatory Preliminary banner */}
        <PreliminaryBanner compact />
      </div>

      {/* Right controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {/* Active Analysis ID badge */}
        {analysisId && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid var(--border-subtle)',
              padding: '0.25rem 0.65rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.75rem',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-secondary)',
            }}
          >
            <span style={{ color: 'var(--text-muted)' }}>CASE:</span>
            <span style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>{analysisId}</span>
          </div>
        )}

        {/* Blueprint Viewer Button */}
        <button
          onClick={() => navigate('/blueprint')}
          className="btn-secondary"
          title="Inspect the 24-flow architectural blueprint"
          style={{ padding: '0.4rem 0.75rem', fontSize: '0.78rem' }}
        >
          <Map size={14} /> Blueprint
        </button>

        {/* Reset Analysis button */}
        <button
          onClick={resetAnalysis}
          className="btn-secondary"
          title="Reset current analysis buffer"
          style={{ padding: '0.4rem 0.65rem', fontSize: '0.78rem' }}
        >
          <RotateCcw size={13} /> Reset
        </button>

        {/* New Analysis Button */}
        <button
          onClick={handleStartNew}
          className="btn-primary"
          style={{ padding: '0.4rem 0.85rem', fontSize: '0.78rem' }}
        >
          <PlusCircle size={14} /> New Analysis
        </button>

        {/* Simulate Session Expiry button for Flow 02 verification */}
        <button
          onClick={handleSimulateExpiry}
          className="btn-secondary"
          title="Simulate session timeout to test Flow 02 re-authentication"
          style={{
            padding: '0.4rem 0.65rem',
            fontSize: '0.75rem',
            color: '#f59e0b',
            borderColor: 'rgba(245, 158, 11, 0.3)',
          }}
        >
          <Clock size={13} /> Timeout Test
        </button>

        {/* User Profile Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            paddingLeft: '0.5rem',
            borderLeft: '1px solid var(--border-subtle)',
          }}
        >
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              background: 'rgba(56, 189, 248, 0.15)',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-cyan)',
              fontSize: '0.75rem',
            }}
          >
            <UserIcon size={15} />
          </div>
          <div style={{ lineHeight: 1.2 }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#fff' }}>
              {user?.name || 'Clinician'}
            </div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
              {user?.role || 'Attending'}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
