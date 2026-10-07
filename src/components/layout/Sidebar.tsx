import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAnalysis } from '../../context/AnalysisContext';
import {
  LayoutDashboard,
  ScanLine,
  History,
  FileCheck2,
  Map,
  LogOut,
  Info,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const { analysisId, prediction, originalImage } = useAnalysis();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const muraRegions = ['wrist', 'elbow', 'finger', 'forearm', 'hand', 'humerus', 'shoulder'];

  return (
    <aside
      style={{
        width: 'var(--sidebar-width)',
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flexShrink: 0,
        height: 'calc(100vh - var(--header-height))',
        position: 'sticky',
        top: 'var(--header-height)',
        padding: '1.25rem 0.85rem',
        overflowY: 'auto',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Navigation Section */}
        <div>
          <div
            style={{
              fontSize: '0.68rem',
              fontWeight: 700,
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              padding: '0 0.5rem 0.5rem',
            }}
          >
            System Navigation
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <NavLink
              to="/dashboard"
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.6rem 0.75rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#38bdf8' : 'var(--text-secondary)',
                background: isActive ? 'rgba(14, 165, 233, 0.12)' : 'transparent',
                border: isActive ? '1px solid rgba(14, 165, 233, 0.3)' : '1px solid transparent',
              })}
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </NavLink>

            <NavLink
              to="/analysis/upload"
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.6rem 0.75rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#38bdf8' : 'var(--text-secondary)',
                background: isActive ? 'rgba(14, 165, 233, 0.12)' : 'transparent',
                border: isActive ? '1px solid rgba(14, 165, 233, 0.3)' : '1px solid transparent',
              })}
            >
              <ScanLine size={18} />
              <span>New Analysis</span>
              {originalImage && (
                <span
                  style={{
                    marginLeft: 'auto',
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: '#0ea5e9',
                  }}
                />
              )}
            </NavLink>

            <NavLink
              to="/history"
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.6rem 0.75rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#38bdf8' : 'var(--text-secondary)',
                background: isActive ? 'rgba(14, 165, 233, 0.12)' : 'transparent',
                border: isActive ? '1px solid rgba(14, 165, 233, 0.3)' : '1px solid transparent',
              })}
            >
              <History size={18} />
              <span>Analysis History</span>
            </NavLink>

            <NavLink
              to="/blueprint"
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.6rem 0.75rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#38bdf8' : 'var(--text-secondary)',
                background: isActive ? 'rgba(14, 165, 233, 0.12)' : 'transparent',
                border: isActive ? '1px solid rgba(14, 165, 233, 0.3)' : '1px solid transparent',
              })}
            >
              <Map size={18} />
              <span>Workflow Blueprint</span>
            </NavLink>
          </nav>
        </div>

        {/* Current Active Pipeline Card */}
        {originalImage && (
          <div
            className="glass-card"
            style={{
              padding: '0.85rem',
              background: 'rgba(14, 165, 233, 0.05)',
              border: '1px solid rgba(14, 165, 233, 0.2)',
            }}
          >
            <div style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)', fontWeight: 600, marginBottom: 4 }}>
              ACTIVE SESSION
            </div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {analysisId}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>
              Status: {prediction ? `Screened (${prediction})` : 'In Progress'}
            </div>
            <button
              onClick={() => navigate('/analysis/final-report')}
              style={{
                marginTop: 8,
                fontSize: '0.75rem',
                color: '#38bdf8',
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              Resume Report <ChevronRight size={12} />
            </button>
          </div>
        )}

        {/* MURA Boundary Guidelines */}
        <div>
          <div
            style={{
              fontSize: '0.68rem',
              fontWeight: 700,
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              padding: '0 0.5rem 0.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Info size={12} /> Supported Anatomies
          </div>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.3rem',
              padding: '0 0.25rem',
            }}
          >
            {muraRegions.map((r) => (
              <span
                key={r}
                style={{
                  fontSize: '0.68rem',
                  padding: '0.15rem 0.45rem',
                  borderRadius: '4px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {r}
              </span>
            ))}
          </div>
          <div
            style={{
              fontSize: '0.7rem',
              color: 'var(--text-muted)',
              marginTop: '0.5rem',
              padding: '0 0.25rem',
              lineHeight: 1.3,
            }}
          >
            Study-level normal / abnormal classification only.
          </div>
        </div>
      </div>

      {/* User Session Footer */}
      <div
        style={{
          borderTop: '1px solid var(--border-subtle)',
          paddingTop: '0.85rem',
          marginTop: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #0284c7, #0f172a)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: '#38bdf8',
              border: '1px solid rgba(56, 189, 248, 0.3)',
            }}
          >
            {user?.name ? user.name.split(' ')[1]?.[0] || 'C' : 'U'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: '0.825rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user?.name || 'Dr. Reviewer'}
            </div>
            <div
              style={{
                fontSize: '0.68rem',
                color: 'var(--text-muted)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user?.role || 'Clinician'}
            </div>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="btn-secondary"
          style={{
            padding: '0.45rem',
            fontSize: '0.8rem',
            justifyContent: 'center',
            color: '#f87171',
            borderColor: 'rgba(244, 63, 94, 0.2)',
          }}
        >
          <LogOut size={14} /> End Session (Flow 18)
        </button>
      </div>
    </aside>
  );
};
