import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAnalysis } from '../../context/AnalysisContext';
import { useToast } from '../../context/ToastContext';
import { PRESET_STUDIES } from '../../services';
import { StepNavigationButtons } from '../../components/analysis/StepNavigationButtons';
import { ErrorState } from '../../components/common/ErrorState';
import {
  UploadCloud,
  FileCheck2,
  AlertTriangle,
  Sparkles,
  Layers,
  CheckCircle2,
  FileText,
} from 'lucide-react';

export const Step1UploadPage: React.FC = () => {
  const {
    analysisId,
    originalImage,
    originalFileName,
    validatedImage,
    setImageUpload,
    loadPreset,
    isProcessing,
    pipelineError,
  } = useAnalysis();

  const { showToast } = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      await setImageUpload(reader.result as string, file.name);
      showToast({
        type: 'success',
        title: 'Image Uploaded & Validated',
        message: `${file.name} meets MURA format specifications.`,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      await setImageUpload(reader.result as string, file.name);
      showToast({
        type: 'success',
        title: 'Image Uploaded & Validated',
        message: `${file.name} accepted.`,
      });
    };
    reader.readAsDataURL(file);
  };

  const handlePresetSelect = async (presetId: string) => {
    await loadPreset(presetId);
    showToast({
      type: 'info',
      title: 'MURA Preset Loaded',
      message: 'Ready for image quality and preprocessing assessment.',
    });
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Step Header */}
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
            FLOW 04 — X-RAY UPLOAD & VALIDATION
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Case ID: {analysisId}</span>
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
          Step 1: Upload & Input Validation
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          An invalid image is rejected here and can never enter the ML pipeline. Select a local radiograph or test with a curated MURA study preset.
        </p>
      </div>

      {pipelineError && (
        <ErrorState
          title="Image Validation Failed"
          errorMessage={pipelineError}
          onRetry={() => fileInputRef.current?.click()}
          errorCategory="Validation Rejection (Flow 04)"
        />
      )}

      {/* Main Grid: Upload Zone + Presets */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '1.5rem' }}>
        {/* Drop Zone */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className="glass-card"
          style={{
            padding: '2.5rem 1.5rem',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            border: dragActive
              ? '2px dashed var(--accent-cyan)'
              : originalImage
              ? '1px solid rgba(16, 185, 129, 0.4)'
              : '2px dashed var(--border-subtle)',
            background: dragActive
              ? 'rgba(6, 182, 212, 0.08)'
              : originalImage
              ? 'rgba(16, 185, 129, 0.03)'
              : 'var(--bg-card)',
            cursor: 'pointer',
            minHeight: 340,
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/png,image/jpeg,image/dicom,.dcm"
            style={{ display: 'none' }}
          />

          {originalImage ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '100%' }}>
              <div
                style={{
                  width: 180,
                  height: 180,
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  background: '#04070e',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  boxShadow: 'var(--shadow-md)',
                }}
              >
                <img
                  src={originalImage}
                  alt="Uploaded X-ray"
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', color: '#34d399', fontWeight: 600, fontSize: '0.9rem' }}>
                  <CheckCircle2 size={16} /> Input Validation Passed
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2, fontFamily: 'var(--font-mono)' }}>
                  {originalFileName || 'xray_study.png'}
                </div>
              </div>

              {validatedImage && (
                <div
                  style={{
                    display: 'flex',
                    gap: '1rem',
                    fontSize: '0.75rem',
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--text-muted)',
                    background: 'rgba(255, 255, 255, 0.03)',
                    padding: '0.4rem 0.85rem',
                    borderRadius: '4px',
                  }}
                >
                  <span>Format: {validatedImage.fileFormat}</span>
                  <span>Dims: {validatedImage.width}×{validatedImage.height}</span>
                  <span>Size: {(validatedImage.fileSizeBytes / 1024).toFixed(0)} KB</span>
                </div>
              )}

              <button
                className="btn-secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                style={{ fontSize: '0.8rem', padding: '0.4rem 0.85rem' }}
              >
                Replace Image
              </button>
            </div>
          ) : (
            <>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: 'rgba(14, 165, 233, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent-cyan)',
                  marginBottom: '1rem',
                }}
              >
                <UploadCloud size={32} />
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff', marginBottom: '0.35rem' }}>
                Drag & Drop Radiograph File Here
              </h3>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', maxWidth: 320, marginBottom: '1.25rem' }}>
                Supported formats: PNG, JPEG, DICOM (.dcm). Minimum resolution: 256×256 pixels. Max size: 25MB.
              </p>
              <button className="btn-primary" style={{ fontSize: '0.85rem' }}>
                Browse Files
              </button>
            </>
          )}
        </div>

        {/* Presets Column */}
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Sparkles size={16} style={{ color: 'var(--accent-cyan)' }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>
              Select Curated MURA Preset Case
            </h3>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Stanford MURA verified synthetic studies across anatomical regions for instant demonstration.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', overflowY: 'auto', maxHeight: 360 }}>
            {PRESET_STUDIES.map((p) => {
              const isSelected = originalImage === p.imageUrl;
              return (
                <div
                  key={p.id}
                  onClick={() => handlePresetSelect(p.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-md)',
                    background: isSelected ? 'rgba(14, 165, 233, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                    border: isSelected ? '1px solid #0ea5e9' : '1px solid var(--border-subtle)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 4,
                      overflow: 'hidden',
                      background: '#030712',
                      flexShrink: 0,
                    }}
                  >
                    <img src={p.imageUrl} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', textTransform: 'uppercase' }}>
                        {p.anatomy} · {p.projection}
                      </span>
                      <span
                        style={{
                          fontSize: '0.65rem',
                          padding: '0.1rem 0.35rem',
                          borderRadius: 3,
                          background: p.expectedStatus === 'Abnormal' ? 'rgba(244, 63, 94, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                          color: p.expectedStatus === 'Abnormal' ? '#fb7185' : '#34d399',
                          fontWeight: 600,
                        }}
                      >
                        {p.expectedStatus}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {p.name}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <StepNavigationButtons
        currentStep={1}
        canProceed={!!originalImage && !!validatedImage?.isValid}
        isProcessing={isProcessing}
        nextStepLabel="Proceed to Quality Check (Flow 05)"
      />
    </div>
  );
};
