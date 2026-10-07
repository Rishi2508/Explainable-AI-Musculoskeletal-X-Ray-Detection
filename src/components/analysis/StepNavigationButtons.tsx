import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { WORKFLOW_STEPS } from '../layout/WorkflowStepBar';

interface StepNavigationButtonsProps {
  currentStep: number;
  canProceed: boolean;
  isProcessing?: boolean;
  onProceed?: () => void;
  nextStepLabel?: string;
  preventAutoNavigate?: boolean;
}

export const StepNavigationButtons: React.FC<StepNavigationButtonsProps> = ({
  currentStep,
  canProceed,
  isProcessing = false,
  onProceed,
  nextStepLabel,
  preventAutoNavigate = false,
}) => {
  const navigate = useNavigate();

  const prevStepDef = WORKFLOW_STEPS.find((s) => s.step === currentStep - 1);
  const nextStepDef = WORKFLOW_STEPS.find((s) => s.step === currentStep + 1);

  const handleNext = () => {
    if (onProceed) {
      onProceed();
    } else if (!preventAutoNavigate && nextStepDef) {
      navigate(nextStepDef.path);
    }
  };

  const handlePrev = () => {
    if (prevStepDef) {
      navigate(prevStepDef.path);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: '2rem',
        paddingTop: '1.25rem',
        borderTop: '1px solid var(--border-subtle)',
      }}
    >
      <div>
        {prevStepDef ? (
          <button
            className="btn-secondary"
            onClick={handlePrev}
            disabled={isProcessing}
            style={{ fontSize: '0.85rem' }}
          >
            <ArrowLeft size={16} /> Back: {prevStepDef.shortLabel}
          </button>
        ) : (
          <div />
        )}
      </div>

      <div>
        {nextStepDef ? (
          <button
            className="btn-primary"
            onClick={handleNext}
            disabled={!canProceed || isProcessing}
            style={{ fontSize: '0.85rem' }}
          >
            {isProcessing ? (
              <>
                <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                Computing Step...
              </>
            ) : (
              <>
                {nextStepLabel || `Proceed to ${nextStepDef.shortLabel}`}
                <ArrowRight size={16} />
              </>
            )}
          </button>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
};
