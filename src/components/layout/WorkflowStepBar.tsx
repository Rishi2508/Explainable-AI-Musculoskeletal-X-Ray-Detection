import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAnalysis } from '../../context/AnalysisContext';
import {
  Upload,
  CheckCheck,
  Cpu,
  Compass,
  Scan,
  Sparkles,
  ShieldCheck,
  FileSpreadsheet,
  FileText,
  ShieldAlert,
  FileCheck,
  UserCheck,
} from 'lucide-react';

export interface WorkflowStepDef {
  step: number;
  id: string;
  label: string;
  shortLabel: string;
  path: string;
  icon: React.ElementType;
}

export const WORKFLOW_STEPS: WorkflowStepDef[] = [
  { step: 1, id: 'upload', label: 'Upload & Validation', shortLabel: 'Upload', path: '/analysis/upload', icon: Upload },
  { step: 2, id: 'quality', label: 'Image Quality', shortLabel: 'Quality', path: '/analysis/quality', icon: CheckCheck },
  { step: 3, id: 'preprocessing', label: 'Preprocessing', shortLabel: 'Preprocess', path: '/analysis/preprocessing', icon: Cpu },
  { step: 4, id: 'routing', label: 'Anatomical Routing', shortLabel: 'Routing', path: '/analysis/routing', icon: Compass },
  { step: 5, id: 'vision', label: 'Vision Inference', shortLabel: 'Vision', path: '/analysis/vision', icon: Scan },
  { step: 6, id: 'explainability', label: 'Explainability', shortLabel: 'Grad-CAM', path: '/analysis/explainability', icon: Sparkles },
  { step: 7, id: 'verification', label: 'Evidence Verification', shortLabel: 'Verify', path: '/analysis/verification', icon: ShieldCheck },
  { step: 8, id: 'findings', label: 'Structured Findings', shortLabel: 'Findings', path: '/analysis/findings', icon: FileSpreadsheet },
  { step: 9, id: 'report', label: 'GenAI Report', shortLabel: 'GenAI', path: '/analysis/genai-report', icon: FileText },
  { step: 10, id: 'safety', label: 'Safety Check', shortLabel: 'Safety', path: '/analysis/safety-check', icon: ShieldAlert },
  { step: 11, id: 'final', label: 'Final Report', shortLabel: 'Report', path: '/analysis/final-report', icon: FileCheck },
  { step: 12, id: 'review', label: 'Human Review', shortLabel: 'Review', path: '/analysis/human-review', icon: UserCheck },
];

export const WorkflowStepBar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { originalImage, visionResult, structuredFindings, generatedReport, reviewStatus } = useAnalysis();

  const currentStepDef = WORKFLOW_STEPS.find((s) => location.pathname === s.path) || WORKFLOW_STEPS[0];
  const currentStep = currentStepDef.step;

  const isStepAccessible = (step: number) => {
    if (step === 1) return true;
    if (!originalImage) return false;
    if (step <= 4) return true;
    if (step <= 7) return true;
    if (step === 8) return !!visionResult;
    if (step === 9 || step === 10) return !!structuredFindings;
    if (step === 11 || step === 12) return !!generatedReport;
    return true;
  };

  const isStepComplete = (step: number) => {
    if (step === 1) return !!originalImage;
    if (step <= 4) return currentStep > step || !!visionResult;
    if (step === 5) return !!visionResult;
    if (step <= 7) return currentStep > step || !!structuredFindings;
    if (step === 8) return !!structuredFindings;
    if (step === 9) return !!generatedReport;
    if (step === 10) return currentStep > 10;
    if (step === 11) return currentStep > 11;
    if (step === 12) return reviewStatus.decision !== 'UNREVIEWED';
    return false;
  };

  return (
    <div
      style={{
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-subtle)',
        padding: '0.75rem 1.5rem',
        overflowX: 'auto',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem',
          minWidth: 'max-content',
        }}
      >
        {WORKFLOW_STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isActive = currentStep === step.step;
          const accessible = isStepAccessible(step.step);
          const completed = isStepComplete(step.step);

          return (
            <React.Fragment key={step.id}>
              <button
                disabled={!accessible}
                onClick={() => navigate(step.path)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.4rem 0.65rem',
                  borderRadius: 'var(--radius-md)',
                  background: isActive
                    ? 'rgba(14, 165, 233, 0.15)'
                    : completed
                    ? 'rgba(16, 185, 129, 0.08)'
                    : 'transparent',
                  border: isActive
                    ? '1px solid #0ea5e9'
                    : completed
                    ? '1px solid rgba(16, 185, 129, 0.25)'
                    : '1px solid transparent',
                  color: isActive
                    ? '#38bdf8'
                    : completed
                    ? '#34d399'
                    : accessible
                    ? 'var(--text-secondary)'
                    : 'var(--text-muted)',
                  cursor: accessible ? 'pointer' : 'not-allowed',
                  opacity: accessible ? 1 : 0.45,
                  fontSize: '0.78rem',
                  fontWeight: isActive ? 600 : 500,
                  transition: 'all 0.15s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                <div
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.7rem',
                    fontFamily: 'var(--font-mono)',
                    background: isActive
                      ? '#0ea5e9'
                      : completed
                      ? 'rgba(16, 185, 129, 0.2)'
                      : 'rgba(255, 255, 255, 0.05)',
                    color: isActive ? '#fff' : completed ? '#34d399' : 'inherit',
                  }}
                >
                  {completed ? '✓' : step.step}
                </div>
                <Icon size={14} />
                <span>{step.shortLabel}</span>
              </button>

              {idx < WORKFLOW_STEPS.length - 1 && (
                <div
                  style={{
                    width: 14,
                    height: 1,
                    background: completed ? 'rgba(16, 185, 129, 0.4)' : 'rgba(255, 255, 255, 0.1)',
                    flexShrink: 0,
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
