import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PreliminaryBanner } from '../../components/common/PreliminaryBanner';
import {
  Map,
  Layers,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Workflow,
  Search,
  ExternalLink,
} from 'lucide-react';

interface FlowCard {
  number: number;
  id: string;
  title: string;
  category: 'User Flow' | 'AI / Model Flow' | 'Data / Safety Flow' | 'Architecture & Roadmap';
  summary: string;
  appRoute?: string;
  tags: string[];
}

const ALL_24_FLOWS: FlowCard[] = [
  {
    number: 1,
    id: 'flow-01',
    title: 'Master System Workflow',
    category: 'Architecture & Roadmap',
    summary: 'End-to-end pipeline covering the complete user journey from launch to session logout.',
    appRoute: '/dashboard',
    tags: ['Master', 'Orchestration'],
  },
  {
    number: 2,
    id: 'flow-02',
    title: 'Application Entry & Authentication',
    category: 'User Flow',
    summary: 'Clinical credential authentication, role gating, and session lifecycle management.',
    appRoute: '/login',
    tags: ['Auth', 'Credentials'],
  },
  {
    number: 3,
    id: 'flow-03',
    title: 'Dashboard Hub',
    category: 'User Flow',
    summary: 'Primary operational cockpit for launching new studies, inspecting stats, and navigating history.',
    appRoute: '/dashboard',
    tags: ['Cockpit', 'Navigation'],
  },
  {
    number: 4,
    id: 'flow-04',
    title: 'X-Ray Upload & Input Validation',
    category: 'User Flow',
    summary: 'Validates file existence, format (PNG/JPEG/DICOM), size limits, readability, and dimensions.',
    appRoute: '/analysis/upload',
    tags: ['Upload', 'Validation'],
  },
  {
    number: 5,
    id: 'flow-05',
    title: 'Image Quality Check',
    category: 'AI / Model Flow',
    summary: 'Assesses sharpness, blur index, contrast, brightness, and crop integrity before inference.',
    appRoute: '/analysis/quality',
    tags: ['Quality', 'Sharpness'],
  },
  {
    number: 6,
    id: 'flow-06',
    title: 'Image Preprocessing Pipeline',
    category: 'AI / Model Flow',
    summary: 'Transforms radiograph into model-ready tensor artifact via grayscale, bicubic resampling, zero-mean normalization, and CLAHE.',
    appRoute: '/analysis/preprocessing',
    tags: ['Tensor', 'CLAHE', 'Resampling'],
  },
  {
    number: 7,
    id: 'flow-07',
    title: 'Anatomy / Projection / Body-Side Routing',
    category: 'AI / Model Flow',
    summary: 'Multi-region classifier mapping radiograph to 7 MURA regions (wrist, elbow, finger, forearm, hand, humerus, shoulder) with fallback manual confirmation.',
    appRoute: '/analysis/routing',
    tags: ['MURA', 'Routing', 'Fallback'],
  },
  {
    number: 8,
    id: 'flow-08',
    title: 'Main Computer Vision Abnormality Detection',
    category: 'AI / Model Flow',
    summary: 'Binary study-level inference (Normal vs Abnormal) using region-calibrated DenseNet-169 backbone.',
    appRoute: '/analysis/vision',
    tags: ['DenseNet-169', 'Normal/Abnormal'],
  },
  {
    number: 9,
    id: 'flow-09',
    title: 'Explainability & Visual Saliency (Grad-CAM)',
    category: 'AI / Model Flow',
    summary: 'Gradient-weighted class activation mapping (Grad-CAM / Grad-CAM++). Strictly affirms model explanation ≠ ground-truth anatomical localization.',
    appRoute: '/analysis/explainability',
    tags: ['Grad-CAM', 'Explainability'],
  },
  {
    number: 10,
    id: 'flow-10',
    title: 'Evidence Verification Safety Gate',
    category: 'Data / Safety Flow',
    summary: 'Prevents unsupported predictions from reaching reporting; audits neural activation focus against skeletal anatomy.',
    appRoute: '/analysis/verification',
    tags: ['Gate', 'Audit', 'Consistency'],
  },
  {
    number: 11,
    id: 'flow-11',
    title: 'Structured Clinical Findings',
    category: 'Data / Safety Flow',
    summary: 'Boundary layer between computer vision and language models. Rigid JSON schema encapsulating verified findings.',
    appRoute: '/analysis/findings',
    tags: ['Boundary', 'JSON Schema'],
  },
  {
    number: 12,
    id: 'flow-12',
    title: 'Generative AI Preliminary Report Generation',
    category: 'Data / Safety Flow',
    summary: 'Converts verified structured findings into professional radiological language. Raw pixels are strictly excluded from LLM context.',
    appRoute: '/analysis/genai-report',
    tags: ['GenAI', 'Template', 'Prompt'],
  },
  {
    number: 13,
    id: 'flow-13',
    title: 'Report Safety & Anti-Hallucination Verification',
    category: 'Data / Safety Flow',
    summary: 'Automated lexical check comparing report statements against findings; blocks forbidden out-of-scope diagnoses.',
    appRoute: '/analysis/safety-check',
    tags: ['Safety', 'Anti-Hallucination'],
  },
  {
    number: 14,
    id: 'flow-14',
    title: 'Final Preliminary Report Presentation',
    category: 'User Flow',
    summary: 'Official study document display with mandatory Preliminary / AI-Assisted labels, print export, and history save.',
    appRoute: '/analysis/final-report',
    tags: ['Report', 'Print/PDF'],
  },
  {
    number: 15,
    id: 'flow-15',
    title: 'Human-in-the-Loop Review',
    category: 'User Flow',
    summary: 'Gives clinician final authority to Accept, Edit, or Reject AI screening outputs before case closure.',
    appRoute: '/analysis/human-review',
    tags: ['Human Review', 'Clinician Sign-off'],
  },
  {
    number: 16,
    id: 'flow-16',
    title: 'Complete Error & Exception Handling',
    category: 'Architecture & Roadmap',
    summary: 'Universal fail-safe convergence: suppress report generation, log anomaly safely, allow retry or route to clinician audit.',
    tags: ['Fail-Safe', 'Exception Handling'],
  },
  {
    number: 17,
    id: 'flow-17',
    title: 'Analysis History & Persistent Archive',
    category: 'User Flow',
    summary: 'Indexed searchable repository associating every study with a unique Analysis ID and permanent audit trail.',
    appRoute: '/history',
    tags: ['Archive', 'Audit Trail'],
  },
  {
    number: 18,
    id: 'flow-18',
    title: 'Session Teardown & Logout',
    category: 'User Flow',
    summary: 'Invalidates session token, purges in-memory buffers, and returns user to login portal.',
    appRoute: '/login',
    tags: ['Session', 'Teardown'],
  },
  {
    number: 19,
    id: 'flow-19',
    title: 'End-to-End Technical Architecture',
    category: 'Architecture & Roadmap',
    summary: 'Five-tier separation: Web UI → API Gateway → AI/ML Vision → GenAI Service → Persistence Layer.',
    tags: ['Architecture', 'Layers'],
  },
  {
    number: 20,
    id: 'flow-20',
    title: 'AI / Agentic Orchestration Chain',
    category: 'AI / Model Flow',
    summary: 'Conceptual agent pipeline (Router, Quality, Vision, Evidence, Verification, Findings, Report, and Audit agents).',
    tags: ['Agents', 'Orchestration'],
  },
  {
    number: 21,
    id: 'flow-21',
    title: 'Data Flow Between System Components',
    category: 'Data / Safety Flow',
    summary: 'Deterministic artifact transitions: X-Ray → Preprocessor → Model Tensor → Vision Model → Prediction → Grad-CAM → Evidence → Findings → GenAI → Report.',
    tags: ['Data Flow', 'Artifacts'],
  },
  {
    number: 22,
    id: 'flow-22',
    title: 'Complete User Journey Map',
    category: 'User Flow',
    summary: 'Simplified sequential journey tailored for non-technical examiners and regulatory assessors.',
    tags: ['User Journey'],
  },
  {
    number: 23,
    id: 'flow-23',
    title: 'Complete Project Master Map',
    category: 'Architecture & Roadmap',
    summary: 'Tri-branch unification connecting User Flow, AI Flow, and Data Flow into a single cohesive system blueprint.',
    tags: ['Master Map'],
  },
  {
    number: 24,
    id: 'flow-24',
    title: 'Future Extension Roadmap',
    category: 'Architecture & Roadmap',
    summary: 'Current scope stops at binary preliminary report. Fracture localization, segmentation, and multi-pathology grading marked as future scope.',
    tags: ['Roadmap', 'Future Scope'],
  },
];

export const BlueprintViewerPage: React.FC = () => {
  const navigate = useNavigate();
  const [filterCat, setFilterCat] = useState<string>('all');
  const [search, setSearch] = useState<string>('');

  const categories = ['all', 'User Flow', 'AI / Model Flow', 'Data / Safety Flow', 'Architecture & Roadmap'];

  const filteredFlows = ALL_24_FLOWS.filter((f) => {
    const matchCat = filterCat === 'all' || f.category === filterCat;
    const matchSearch =
      f.title.toLowerCase().includes(search.toLowerCase()) ||
      f.summary.toLowerCase().includes(search.toLowerCase()) ||
      f.id.includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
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
            24-FLOW ARCHITECTURAL BLUEPRINT DIRECTORY
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Source of Truth Specification</span>
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
          Complete 24-Flow Master Blueprint
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Detailed catalog reflecting every documented flow from the capstone design blueprint. Click any flow to jump directly to its live frontend implementation.
        </p>
      </div>

      <PreliminaryBanner />

      {/* Filter and Category tabs */}
      <div
        className="glass-card"
        style={{
          padding: '1rem 1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setFilterCat(c)}
              style={{
                padding: '0.4rem 0.8rem',
                fontSize: '0.8rem',
                borderRadius: 'var(--radius-md)',
                background: filterCat === c ? 'rgba(14, 165, 233, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                border: filterCat === c ? '1px solid #0ea5e9' : '1px solid var(--border-subtle)',
                color: filterCat === c ? '#38bdf8' : 'var(--text-secondary)',
                fontWeight: filterCat === c ? 600 : 500,
                textTransform: 'capitalize',
              }}
            >
              {c === 'all' ? 'All 24 Flows' : c}
            </button>
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '0.4rem 0.75rem',
          }}
        >
          <Search size={15} style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search flow title or concept..."
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#fff',
              fontSize: '0.825rem',
              width: 220,
            }}
          />
        </div>
      </div>

      {/* Grid of 24 Flows */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '1.25rem',
        }}
      >
        {filteredFlows.map((flow) => (
          <div
            key={flow.id}
            className="glass-card"
            style={{
              padding: '1.35rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.85rem',
              background: 'rgba(255, 255, 255, 0.02)',
              position: 'relative',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 700,
                  color: 'var(--accent-cyan)',
                  background: 'rgba(6, 182, 212, 0.1)',
                  padding: '0.15rem 0.5rem',
                  borderRadius: 4,
                  border: '1px solid rgba(6, 182, 212, 0.25)',
                }}
              >
                FLOW {flow.number < 10 ? `0${flow.number}` : flow.number}
              </span>

              <span
                style={{
                  fontSize: '0.68rem',
                  color: 'var(--text-muted)',
                  background: 'rgba(255, 255, 255, 0.04)',
                  padding: '0.15rem 0.45rem',
                  borderRadius: 4,
                }}
              >
                {flow.category}
              </span>
            </div>

            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff', lineHeight: 1.3 }}>
              {flow.title}
            </h3>

            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              {flow.summary}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: 'auto' }}>
              {flow.tags.map((tag) => (
                <span
                  key={tag}
                  style={{
                    fontSize: '0.68rem',
                    padding: '0.1rem 0.4rem',
                    borderRadius: 3,
                    background: 'rgba(255, 255, 255, 0.03)',
                    color: 'var(--text-muted)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  #{tag}
                </span>
              ))}
            </div>

            {flow.appRoute && (
              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
                <button
                  onClick={() => navigate(flow.appRoute!)}
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--accent-cyan)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  Open Live Component <ExternalLink size={13} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
