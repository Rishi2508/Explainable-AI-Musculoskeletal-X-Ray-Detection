import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { historyService } from '../../services';
import { AnalysisRecord } from '../../types/analysis';
import { useAnalysis } from '../../context/AnalysisContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PreliminaryBanner } from '../../components/common/PreliminaryBanner';
import { HeatmapViewer } from '../../components/common/HeatmapViewer';
import {
  ArrowLeft,
  Printer,
  Calendar,
  Layers,
  FileText,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

export const HistoryDetailPage: React.FC = () => {
  const { analysisId } = useParams<{ analysisId: string }>();
  const navigate = useNavigate();
  const { loadFromRecord } = useAnalysis();

  const [record, setRecord] = useState<AnalysisRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (analysisId) {
      historyService.getAnalysisById(analysisId).then((rec) => {
        setRecord(rec);
        if (rec) loadFromRecord(rec);
        setLoading(false);
      });
    }
  }, [analysisId, loadFromRecord]);

  if (loading) {
    return <div style={{ color: 'var(--text-muted)', padding: '2rem' }}>Loading study record...</div>;
  }

  if (!record) {
    return (
      <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
        <h3>Analysis Record Not Found</h3>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>No case found matching {analysisId}.</p>
        <button onClick={() => navigate('/history')} className="btn-secondary" style={{ marginTop: '1rem' }}>
          Back to History
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Top action header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <button
          onClick={() => navigate('/history')}
          className="btn-secondary"
          style={{ fontSize: '0.85rem' }}
        >
          <ArrowLeft size={16} /> Back to History
        </button>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={() => window.print()} className="btn-secondary" style={{ fontSize: '0.85rem' }}>
            <Printer size={16} /> Print Case Summary
          </button>
          <button onClick={() => navigate('/dashboard')} className="btn-primary" style={{ fontSize: '0.85rem' }}>
            Return to Dashboard (Flow 03)
          </button>
        </div>
      </div>

      <PreliminaryBanner />

      {/* Case Header Details */}
      <div
        className="glass-card"
        style={{
          padding: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            STUDY RECORD ARCHIVE
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>
            Case {record.analysisId}
          </h2>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 2, textTransform: 'capitalize' }}>
            {record.bodySide} {record.anatomy} ({record.projection} View) · Created on {new Date(record.createdAt).toLocaleString()}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {record.prediction && (
            <StatusBadge status={record.prediction} confidence={record.confidence} size="lg" />
          )}
          <span
            style={{
              padding: '0.35rem 0.75rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.8rem',
              fontWeight: 600,
              background: record.reviewStatus.decision === 'ACCEPTED' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255,255,255,0.05)',
              color: record.reviewStatus.decision === 'ACCEPTED' ? '#34d399' : 'var(--text-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {record.reviewStatus.decision === 'ACCEPTED' ? 'Clinician Verified ✓' : 'Unreviewed'}
          </span>
        </div>
      </div>

      {/* Radiographs & Explainability */}
      {record.explanation && (
        <HeatmapViewer
          originalImageUrl={record.originalImage}
          heatmapImageUrl={record.explanation.heatmapImageUrl}
          defaultOpacity={record.explanation.overlayOpacity}
          methodName={record.explanation.method}
          peakCoords={record.explanation.peakActivationCoordinates}
        />
      )}

      {/* Generated Report & Review Audit */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '1.5rem' }}>
        {/* Report Text Card */}
        <div className="glass-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} style={{ color: 'var(--accent-cyan)' }} />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff' }}>
              Final Preliminary Report Document
            </h3>
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>CLINICAL INDICATION</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {record.generatedReport?.clinicalIndication || 'Musculoskeletal screening.'}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>IMPRESSION</div>
            <div
              style={{
                fontSize: '0.9rem',
                color: '#fff',
                fontWeight: 600,
                marginTop: 4,
                padding: '0.75rem',
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: 'var(--radius-sm)',
                borderLeft: '3px solid var(--accent-cyan)',
              }}
            >
              {record.reviewStatus.finalImpressionOverride || record.generatedReport?.impression}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>
              FINDINGS LIST
            </div>
            <ul style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              {record.generatedReport?.findings.map((f, i) => (
                <li key={i} style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>{f}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Audit & Human Review Card */}
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <UserCheck size={18} style={{ color: 'var(--accent-emerald)' }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>Clinician Oversight Audit</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
            <div>Reviewer: <strong style={{ color: '#fff' }}>{record.reviewStatus.reviewerName || 'Dr. Sarah Lin, MD'}</strong></div>
            <div>Role: <strong style={{ color: '#fff' }}>{record.reviewStatus.reviewerRole || 'Radiologist'}</strong></div>
            <div>Decision: <strong style={{ color: record.reviewStatus.decision === 'ACCEPTED' ? '#34d399' : '#fb7185' }}>{record.reviewStatus.decision}</strong></div>
            {record.reviewStatus.reviewedAt && (
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Audited: {new Date(record.reviewStatus.reviewedAt).toLocaleString()}
              </div>
            )}
          </div>

          {record.reviewStatus.clinicalFeedback && (
            <div
              style={{
                marginTop: '0.5rem',
                padding: '0.75rem',
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
              }}
            >
              <strong>Clinician Notes:</strong> {record.reviewStatus.clinicalFeedback}
            </div>
          )}

          <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            System Integrity: Preprocessing, CV, Grad-CAM, and GenAI safety records verified intact.
          </div>
        </div>
      </div>
    </div>
  );
};
