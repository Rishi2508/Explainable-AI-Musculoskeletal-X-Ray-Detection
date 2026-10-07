import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAnalysis } from '../../context/AnalysisContext';
import { historyService, PRESET_STUDIES } from '../../services';
import { AnalysisRecord } from '../../types/analysis';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PreliminaryBanner } from '../../components/common/PreliminaryBanner';
import {
  ScanLine,
  History,
  TrendingUp,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Calendar,
  Layers,
  FileText,
  Eye,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { resetAnalysis, loadPreset, loadFromRecord } = useAnalysis();
  const navigate = useNavigate();

  const [historyList, setHistoryList] = useState<AnalysisRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    historyService.getAllAnalyses().then((res) => {
      setHistoryList(res);
      setLoadingHistory(false);
    });
  }, []);

  const handleStartNew = () => {
    resetAnalysis();
    navigate('/analysis/upload');
  };

  const handleSelectPreset = async (presetId: string) => {
    resetAnalysis();
    await loadPreset(presetId);
    navigate('/analysis/upload');
  };

  const handleViewCase = (record: AnalysisRecord) => {
    loadFromRecord(record);
    navigate('/analysis/final-report');
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Welcome Banner */}
      <div
        className="glass-card"
        style={{
          padding: '1.75rem 2rem',
          background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.12) 0%, rgba(19, 28, 49, 0.8) 100%)',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem',
        }}
      >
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
              FLOW 03 — SYSTEM DASHBOARD
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>MURA Evaluation Pipeline</span>
          </div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
            Welcome, {user?.name || 'Dr. Lin'}
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: 620, marginTop: '0.25rem' }}>
            {user?.institution || 'Department of Musculoskeletal Radiology'}. Launch a new study analysis or examine previous AI-assisted screening findings.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={handleStartNew}
            className="btn-primary"
            style={{ padding: '0.75rem 1.5rem', fontSize: '0.95rem' }}
          >
            <ScanLine size={18} />
            <span>Launch New Analysis (Flow 04)</span>
          </button>
        </div>
      </div>

      <PreliminaryBanner />

      {/* Metrics Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
        }}
      >
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>TOTAL CASES LOGGED</span>
            <div style={{ color: 'var(--accent-cyan)', background: 'rgba(6, 182, 212, 0.1)', padding: 6, borderRadius: 6 }}>
              <History size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginTop: '0.5rem' }}>
            {historyList.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Active audit persistence
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>MURA REGIONS</span>
            <div style={{ color: 'var(--accent-blue)', background: 'rgba(14, 165, 233, 0.1)', padding: 6, borderRadius: 6 }}>
              <Layers size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginTop: '0.5rem' }}>
            7 / 7
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Wrist, elbow, finger, forearm, hand, humerus, shoulder
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>SAFETY VERIFICATION GATE</span>
            <div style={{ color: 'var(--accent-emerald)', background: 'rgba(16, 185, 129, 0.1)', padding: 6, borderRadius: 6 }}>
              <ShieldCheck size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#34d399', marginTop: '0.5rem' }}>
            100%
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Flow 10 & 13 audit enforcement active
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>EXPLAINABILITY METHOD</span>
            <div style={{ color: 'var(--accent-indigo)', background: 'rgba(99, 102, 241, 0.1)', padding: 6, borderRadius: 6 }}>
              <Sparkles size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#a5b4fc', marginTop: '0.5rem' }}>
            Grad-CAM / Grad-CAM++
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Convolutional gradient saliency overlays
          </div>
        </div>
      </div>

      {/* Quick Test Presets (1-Click Workflow Launch) */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>
              Quick Presets — Stanford MURA Test Radiographs
            </h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
              Select a calibrated synthetic radiograph case to test the full 12-stage pipeline immediately.
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '1rem',
          }}
        >
          {PRESET_STUDIES.slice(0, 4).map((preset) => (
            <div
              key={preset.id}
              onClick={() => handleSelectPreset(preset.id)}
              className="glass-card"
              style={{
                padding: '1rem',
                cursor: 'pointer',
                display: 'flex',
                gap: '0.85rem',
                alignItems: 'center',
                background: 'rgba(255, 255, 255, 0.03)',
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                  background: '#020617',
                  border: '1px solid var(--border-subtle)',
                  flexShrink: 0,
                }}
              >
                <img src={preset.imageUrl} alt={preset.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: 2 }}>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontFamily: 'var(--font-mono)',
                      color: 'var(--accent-cyan)',
                      textTransform: 'uppercase',
                    }}
                  >
                    {preset.anatomy} ({preset.projection})
                  </span>
                  <StatusBadge status={preset.expectedStatus} size="sm" />
                </div>
                <div
                  style={{
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {preset.name}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  Click to run pipeline
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent History Table */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>Recent Screened Cases (Flow 17)</h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
              Recent analysis records with clinical sign-off status and safety checks.
            </p>
          </div>
          <button
            onClick={() => navigate('/history')}
            className="btn-secondary"
            style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}
          >
            <span>View All History</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {loadingHistory ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading case logs...
          </div>
        ) : historyList.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No analyses recorded yet.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '0.65rem 0.75rem', fontWeight: 600 }}>CASE ID</th>
                  <th style={{ padding: '0.65rem 0.75rem', fontWeight: 600 }}>ANATOMY</th>
                  <th style={{ padding: '0.65rem 0.75rem', fontWeight: 600 }}>PREDICTION</th>
                  <th style={{ padding: '0.65rem 0.75rem', fontWeight: 600 }}>CONFIDENCE</th>
                  <th style={{ padding: '0.65rem 0.75rem', fontWeight: 600 }}>REVIEW STATUS</th>
                  <th style={{ padding: '0.65rem 0.75rem', fontWeight: 600 }}>DATE</th>
                  <th style={{ padding: '0.65rem 0.75rem', fontWeight: 600, textAlign: 'right' }}>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {historyList.map((item) => (
                  <tr
                    key={item.analysisId}
                    style={{
                      borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                      transition: 'background 0.15s ease',
                    }}
                  >
                    <td style={{ padding: '0.85rem 0.75rem', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--accent-cyan)' }}>
                      {item.analysisId}
                    </td>
                    <td style={{ padding: '0.85rem 0.75rem', textTransform: 'capitalize' }}>
                      {item.bodySide} {item.anatomy} ({item.projection})
                    </td>
                    <td style={{ padding: '0.85rem 0.75rem' }}>
                      {item.prediction ? <StatusBadge status={item.prediction} size="sm" /> : '—'}
                    </td>
                    <td style={{ padding: '0.85rem 0.75rem', fontFamily: 'var(--font-mono)' }}>
                      {item.confidence ? `${(item.confidence * 100).toFixed(1)}%` : '—'}
                    </td>
                    <td style={{ padding: '0.85rem 0.75rem' }}>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          padding: '0.15rem 0.5rem',
                          borderRadius: 4,
                          background: item.reviewStatus.decision === 'ACCEPTED' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255,255,255,0.05)',
                          color: item.reviewStatus.decision === 'ACCEPTED' ? '#34d399' : 'var(--text-secondary)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        {item.reviewStatus.decision === 'ACCEPTED' ? 'Clinician Accepted' : 'Unreviewed'}
                      </span>
                    </td>
                    <td style={{ padding: '0.85rem 0.75rem', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '0.85rem 0.75rem', textAlign: 'right' }}>
                      <button
                        onClick={() => handleViewCase(item)}
                        className="btn-secondary"
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.78rem' }}
                      >
                        <Eye size={12} /> View Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
