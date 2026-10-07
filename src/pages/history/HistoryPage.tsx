import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAnalysis } from '../../context/AnalysisContext';
import { historyService } from '../../services';
import { AnalysisRecord, MuraAnatomyRegion } from '../../types/analysis';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PreliminaryBanner } from '../../components/common/PreliminaryBanner';
import {
  History,
  Search,
  Filter,
  Eye,
  Trash2,
  Calendar,
  Layers,
  ArrowRight,
  PlusCircle,
} from 'lucide-react';

export const HistoryPage: React.FC = () => {
  const { loadFromRecord, resetAnalysis } = useAnalysis();
  const navigate = useNavigate();

  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRegion, setFilterRegion] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    historyService.getAllAnalyses().then((data) => {
      setRecords(data);
      setIsLoading(false);
    });
  }, []);

  const handleSelectCase = (record: AnalysisRecord) => {
    loadFromRecord(record);
    navigate(`/history/${record.analysisId}`);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Delete analysis record ${id}?`)) {
      await historyService.deleteAnalysis(id);
      setRecords((prev) => prev.filter((r) => r.analysisId !== id));
    }
  };

  const filtered = records.filter((r) => {
    const matchesSearch =
      r.analysisId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.anatomy && r.anatomy.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesRegion = filterRegion === 'all' || r.anatomy === filterRegion;
    const matchesStatus = filterStatus === 'all' || r.prediction === filterStatus;
    return matchesSearch && matchesRegion && matchesStatus;
  });

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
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
              FLOW 17 — ANALYSIS HISTORY & CASE ARCHIVE
            </span>
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
            Analysis History & Case Repository
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Every stored analysis record is associated with a unique Analysis ID containing full radiographic and explainability artifacts.
          </p>
        </div>

        <button
          onClick={() => {
            resetAnalysis();
            navigate('/analysis/upload');
          }}
          className="btn-primary"
          style={{ fontSize: '0.85rem' }}
        >
          <PlusCircle size={16} /> New Analysis
        </button>
      </div>

      <PreliminaryBanner />

      {/* Filter and Search Bar */}
      <div
        className="glass-card"
        style={{
          padding: '1rem 1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '0.45rem 0.75rem',
            flex: 1,
            minWidth: 200,
          }}
        >
          <Search size={16} style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Case ID (e.g. XR-2026-0491) or anatomy..."
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#fff',
              width: '100%',
              fontSize: '0.85rem',
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Filter size={15} style={{ color: 'var(--text-muted)' }} />
          <select
            value={filterRegion}
            onChange={(e) => setFilterRegion(e.target.value)}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-subtle)',
              color: '#fff',
              padding: '0.45rem 0.75rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.85rem',
            }}
          >
            <option value="all" style={{ background: '#0f172a' }}>All Anatomies</option>
            <option value="wrist" style={{ background: '#0f172a' }}>Wrist</option>
            <option value="elbow" style={{ background: '#0f172a' }}>Elbow</option>
            <option value="finger" style={{ background: '#0f172a' }}>Finger</option>
            <option value="forearm" style={{ background: '#0f172a' }}>Forearm</option>
            <option value="hand" style={{ background: '#0f172a' }}>Hand</option>
            <option value="humerus" style={{ background: '#0f172a' }}>Humerus</option>
            <option value="shoulder" style={{ background: '#0f172a' }}>Shoulder</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-subtle)',
              color: '#fff',
              padding: '0.45rem 0.75rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.85rem',
            }}
          >
            <option value="all" style={{ background: '#0f172a' }}>All Classifications</option>
            <option value="Normal" style={{ background: '#0f172a' }}>Normal</option>
            <option value="Abnormal" style={{ background: '#0f172a' }}>Abnormal</option>
          </select>
        </div>
      </div>

      {/* History Grid / Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '1.25rem',
        }}
      >
        {isLoading ? (
          <div style={{ color: 'var(--text-muted)', padding: '2rem' }}>Loading archive...</div>
        ) : filtered.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', padding: '2rem' }}>No case records match filter.</div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.analysisId}
              onClick={() => handleSelectCase(item)}
              className="glass-card"
              style={{
                padding: '1.25rem',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                background: 'rgba(255, 255, 255, 0.02)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <div
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 'var(--radius-sm)',
                      overflow: 'hidden',
                      background: '#020617',
                      border: '1px solid var(--border-subtle)',
                      flexShrink: 0,
                    }}
                  >
                    <img
                      src={item.originalImage}
                      alt={item.analysisId}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                      {item.analysisId}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                      {item.bodySide} {item.anatomy} ({item.projection})
                    </div>
                  </div>
                </div>

                <button
                  onClick={(e) => handleDelete(item.analysisId, e)}
                  title="Delete record"
                  style={{ color: 'var(--text-muted)', padding: 4 }}
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>PREDICTION</div>
                  {item.prediction ? (
                    <StatusBadge status={item.prediction} confidence={item.confidence} size="sm" />
                  ) : (
                    '—'
                  )}
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>REVIEW</div>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontFamily: 'var(--font-mono)',
                      color: item.reviewStatus.decision === 'ACCEPTED' ? '#34d399' : 'var(--text-secondary)',
                    }}
                  >
                    {item.reviewStatus.decision === 'ACCEPTED' ? 'ACCEPTED ✓' : 'UNREVIEWED'}
                  </span>
                </div>
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '0.75rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.75rem',
                  color: 'var(--text-muted)',
                }}
              >
                <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                <span style={{ color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: 2 }}>
                  View Full Study <ArrowRight size={12} />
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
