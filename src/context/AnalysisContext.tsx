import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  AnalysisRecord,
  MuraAnatomyRegion,
  RadiographicProjection,
  BodySide,
  AbnormalityPrediction,
  ImageValidationDetails,
  ImageQualityMetrics,
  PreprocessingState,
  RoutingResult,
  VisionPredictionResult,
  ExplainabilityArtifact,
  EvidenceVerificationResult,
  StructuredFinding,
  DraftGenAiReport,
  ReportSafetyCheckResult,
  HumanReviewResult,
  HumanReviewDecision,
  ExplainabilityMethod,
} from '../types/analysis';
import {
  validationService,
  qualityService,
  preprocessingService,
  routingService,
  visionService,
  explainabilityService,
  verificationService,
  findingsService,
  reportService,
  safetyService,
  historyService,
  PRESET_STUDIES,
} from '../services';

interface AnalysisContextType {
  // Current analysis state fields
  analysisId: string;
  originalImage: string;
  originalFileName: string;
  validatedImage: ImageValidationDetails | null;
  qualityStatus: ImageQualityMetrics | null;
  preprocessingStatus: PreprocessingState | null;
  anatomy: MuraAnatomyRegion | null;
  projection: RadiographicProjection;
  bodySide: BodySide;
  routingResult: RoutingResult | null;
  prediction: AbnormalityPrediction | null;
  confidence: number | null;
  visionResult: VisionPredictionResult | null;
  explanation: ExplainabilityArtifact | null;
  evidenceStatus: EvidenceVerificationResult | null;
  structuredFindings: StructuredFinding | null;
  generatedReport: DraftGenAiReport | null;
  safetyStatus: ReportSafetyCheckResult | null;
  reviewStatus: HumanReviewResult;

  // Pipeline execution & navigation state
  activeStep: number;
  isProcessing: boolean;
  pipelineError: string | null;

  // Actions
  setActiveStep: (step: number) => void;
  resetAnalysis: () => void;
  loadPreset: (presetId: string) => Promise<void>;
  loadFromRecord: (record: AnalysisRecord) => void;
  setImageUpload: (url: string, fileName: string) => Promise<void>;
  runQualityCheck: () => Promise<boolean>;
  runPreprocessing: (clahe?: boolean, denoise?: boolean) => Promise<boolean>;
  runRouting: (override?: { anatomy?: MuraAnatomyRegion; projection?: RadiographicProjection; bodySide?: BodySide }) => Promise<boolean>;
  runVisionInference: () => Promise<boolean>;
  runExplainability: (method?: ExplainabilityMethod) => Promise<boolean>;
  runEvidenceVerification: () => Promise<boolean>;
  runStructuredFindings: () => Promise<boolean>;
  runReportGeneration: (clinicalContext?: string) => Promise<boolean>;
  runSafetyCheck: () => Promise<boolean>;
  submitReview: (decision: HumanReviewDecision, notes: string, override?: string) => Promise<boolean>;
  saveToHistory: () => Promise<AnalysisRecord>;
}

const generateNewCaseId = () => {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `XR-2026-${num}`;
};

const initialReviewStatus: HumanReviewResult = {
  decision: 'UNREVIEWED',
  reviewerName: '',
  reviewerRole: '',
  clinicalFeedback: '',
  preliminarySignoffAcknowledged: false,
};

const AnalysisContext = createContext<AnalysisContextType | undefined>(undefined);

export const AnalysisProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [analysisId, setAnalysisId] = useState<string>(generateNewCaseId());
  const [originalImage, setOriginalImage] = useState<string>('');
  const [originalFileName, setOriginalFileName] = useState<string>('');
  const [validatedImage, setValidatedImage] = useState<ImageValidationDetails | null>(null);
  const [qualityStatus, setQualityStatus] = useState<ImageQualityMetrics | null>(null);
  const [preprocessingStatus, setPreprocessingStatus] = useState<PreprocessingState | null>(null);
  const [anatomy, setAnatomy] = useState<MuraAnatomyRegion | null>(null);
  const [projection, setProjection] = useState<RadiographicProjection>('PA');
  const [bodySide, setBodySide] = useState<BodySide>('Right');
  const [routingResult, setRoutingResult] = useState<RoutingResult | null>(null);
  const [prediction, setPrediction] = useState<AbnormalityPrediction | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [visionResult, setVisionResult] = useState<VisionPredictionResult | null>(null);
  const [explanation, setExplanation] = useState<ExplainabilityArtifact | null>(null);
  const [evidenceStatus, setEvidenceStatus] = useState<EvidenceVerificationResult | null>(null);
  const [structuredFindings, setStructuredFindings] = useState<StructuredFinding | null>(null);
  const [generatedReport, setGeneratedReport] = useState<DraftGenAiReport | null>(null);
  const [safetyStatus, setSafetyStatus] = useState<ReportSafetyCheckResult | null>(null);
  const [reviewStatus, setReviewStatus] = useState<HumanReviewResult>(initialReviewStatus);

  const [activeStep, setActiveStep] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [pipelineError, setPipelineError] = useState<string | null>(null);

  const resetAnalysis = useCallback(() => {
    setAnalysisId(generateNewCaseId());
    setOriginalImage('');
    setOriginalFileName('');
    setValidatedImage(null);
    setQualityStatus(null);
    setPreprocessingStatus(null);
    setAnatomy(null);
    setProjection('PA');
    setBodySide('Right');
    setRoutingResult(null);
    setPrediction(null);
    setConfidence(null);
    setVisionResult(null);
    setExplanation(null);
    setEvidenceStatus(null);
    setStructuredFindings(null);
    setGeneratedReport(null);
    setSafetyStatus(null);
    setReviewStatus(initialReviewStatus);
    setActiveStep(1);
    setIsProcessing(false);
    setPipelineError(null);
  }, []);

  const loadFromRecord = useCallback((record: AnalysisRecord) => {
    setAnalysisId(record.analysisId);
    setOriginalImage(record.originalImage);
    setOriginalFileName(record.originalFileName);
    setValidatedImage(record.validatedImage);
    setQualityStatus(record.qualityStatus);
    setPreprocessingStatus(record.preprocessingStatus);
    setAnatomy(record.anatomy);
    setProjection(record.projection);
    setBodySide(record.bodySide);
    setRoutingResult(record.routingResult);
    setPrediction(record.prediction);
    setConfidence(record.confidence);
    setVisionResult(record.visionResult);
    setExplanation(record.explanation);
    setEvidenceStatus(record.evidenceStatus);
    setStructuredFindings(record.structuredFindings);
    setGeneratedReport(record.generatedReport);
    setSafetyStatus(record.safetyStatus);
    setReviewStatus(record.reviewStatus);
    setActiveStep(11); // Jump to report preview
    setPipelineError(null);
  }, []);

  const loadPreset = useCallback(async (presetId: string) => {
    setIsProcessing(true);
    setPipelineError(null);
    try {
      const preset = PRESET_STUDIES.find((p) => p.id === presetId) || PRESET_STUDIES[0];
      setOriginalImage(preset.imageUrl);
      setOriginalFileName(`${preset.id}.svg`);
      setAnatomy(preset.anatomy);
      setProjection(preset.projection);
      setBodySide(preset.bodySide);

      // Validate preset image immediately
      const validation = await validationService.validateImage(preset.imageUrl);
      setValidatedImage(validation);
      setActiveStep(1);
    } catch (err: any) {
      setPipelineError(err.message || 'Failed to load preset study.');
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const setImageUpload = useCallback(async (url: string, fileName: string) => {
    setIsProcessing(true);
    setPipelineError(null);
    try {
      setOriginalImage(url);
      setOriginalFileName(fileName);
      const validation = await validationService.validateImage(url);
      setValidatedImage(validation);
      if (!validation.isValid) {
        setPipelineError(validation.errors.join(' '));
      }
    } catch (err: any) {
      setPipelineError(err.message || 'Image validation failed.');
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const runQualityCheck = useCallback(async (): Promise<boolean> => {
    if (!originalImage) return false;
    setIsProcessing(true);
    setPipelineError(null);
    try {
      const result = await qualityService.assessQuality(originalImage);
      setQualityStatus(result);
      if (!result.passed) {
        setPipelineError(result.rejectionReason || 'Image quality below acceptable clinical threshold.');
        return false;
      }
      return true;
    } catch (err: any) {
      setPipelineError(err.message || 'Quality assessment error.');
      return false;
    } finally {
      setIsProcessing(false);
    }
  }, [originalImage]);

  const runPreprocessing = useCallback(
    async (clahe = true, denoise = true): Promise<boolean> => {
      if (!originalImage) return false;
      setIsProcessing(true);
      setPipelineError(null);
      try {
        const prep = await preprocessingService.preprocessImage(originalImage, {
          applyClahe: clahe,
          applyDenoise: denoise,
        });
        setPreprocessingStatus(prep);
        return true;
      } catch (err: any) {
        setPipelineError(err.message || 'Image preprocessing failed.');
        return false;
      } finally {
        setIsProcessing(false);
      }
    },
    [originalImage]
  );

  const runRouting = useCallback(
    async (override?: {
      anatomy?: MuraAnatomyRegion;
      projection?: RadiographicProjection;
      bodySide?: BodySide;
    }): Promise<boolean> => {
      if (!originalImage) return false;
      setIsProcessing(true);
      setPipelineError(null);
      try {
        const res = await routingService.routeAnatomy(originalImage, override);
        setRoutingResult(res);
        setAnatomy(res.detectedRegion);
        setProjection(res.detectedProjection);
        setBodySide(res.detectedSide);
        return true;
      } catch (err: any) {
        setPipelineError(err.message || 'Anatomical routing error.');
        return false;
      } finally {
        setIsProcessing(false);
      }
    },
    [originalImage]
  );

  const runVisionInference = useCallback(async (): Promise<boolean> => {
    if (!anatomy) return false;
    setIsProcessing(true);
    setPipelineError(null);
    try {
      // Check if image corresponds to preset expected status
      const matchingPreset = PRESET_STUDIES.find((p) => p.imageUrl === originalImage);
      const expectedStatus = matchingPreset ? matchingPreset.expectedStatus : undefined;

      const vision = await visionService.predictAbnormality(
        originalImage,
        anatomy,
        expectedStatus
      );
      setVisionResult(vision);
      setPrediction(vision.prediction);
      setConfidence(vision.confidence);
      return true;
    } catch (err: any) {
      setPipelineError(err.message || 'Vision model inference failed.');
      return false;
    } finally {
      setIsProcessing(false);
    }
  }, [anatomy, originalImage]);

  const runExplainability = useCallback(
    async (method: ExplainabilityMethod = 'Grad-CAM'): Promise<boolean> => {
      if (!anatomy || !prediction) return false;
      setIsProcessing(true);
      setPipelineError(null);
      try {
        const expl = await explainabilityService.generateExplanation(
          originalImage,
          anatomy,
          method,
          prediction
        );
        setExplanation(expl);
        return true;
      } catch (err: any) {
        setPipelineError(err.message || 'Failed to generate visual explanation heatmap.');
        return false;
      } finally {
        setIsProcessing(false);
      }
    },
    [anatomy, prediction, originalImage]
  );

  const runEvidenceVerification = useCallback(async (): Promise<boolean> => {
    if (!visionResult || !explanation || !anatomy) return false;
    setIsProcessing(true);
    setPipelineError(null);
    try {
      const verif = await verificationService.verifyEvidence(
        visionResult,
        explanation,
        anatomy
      );
      setEvidenceStatus(verif);
      return verif.passedSafetyGate;
    } catch (err: any) {
      setPipelineError(err.message || 'Evidence verification pipeline failed.');
      return false;
    } finally {
      setIsProcessing(false);
    }
  }, [visionResult, explanation, anatomy]);

  const runStructuredFindings = useCallback(async (): Promise<boolean> => {
    if (!anatomy || !visionResult || !explanation || !evidenceStatus) return false;
    setIsProcessing(true);
    setPipelineError(null);
    try {
      const sf = await findingsService.createStructuredFinding(
        analysisId,
        anatomy,
        projection,
        bodySide,
        visionResult,
        explanation,
        evidenceStatus
      );
      setStructuredFindings(sf);
      return true;
    } catch (err: any) {
      setPipelineError(err.message || 'Failed to build structured finding.');
      return false;
    } finally {
      setIsProcessing(false);
    }
  }, [analysisId, anatomy, projection, bodySide, visionResult, explanation, evidenceStatus]);

  const runReportGeneration = useCallback(
    async (clinicalContext?: string): Promise<boolean> => {
      if (!structuredFindings) return false;
      setIsProcessing(true);
      setPipelineError(null);
      try {
        const draft = await reportService.generateDraftReport(structuredFindings, clinicalContext);
        setGeneratedReport(draft);
        return true;
      } catch (err: any) {
        setPipelineError(err.message || 'GenAI report generation failed.');
        return false;
      } finally {
        setIsProcessing(false);
      }
    },
    [structuredFindings]
  );

  const runSafetyCheck = useCallback(async (): Promise<boolean> => {
    if (!generatedReport || !structuredFindings) return false;
    setIsProcessing(true);
    setPipelineError(null);
    try {
      const safe = await safetyService.verifyReportSafety(generatedReport, structuredFindings);
      setSafetyStatus(safe);
      return safe.passed;
    } catch (err: any) {
      setPipelineError(err.message || 'Report safety validation failed.');
      return false;
    } finally {
      setIsProcessing(false);
    }
  }, [generatedReport, structuredFindings]);

  const submitReview = useCallback(
    async (
      decision: HumanReviewDecision,
      notes: string,
      override?: string
    ): Promise<boolean> => {
      setIsProcessing(true);
      try {
        const review: HumanReviewResult = {
          decision,
          reviewerName: 'Dr. Sarah Lin, MD',
          reviewerRole: 'Radiologist',
          reviewedAt: new Date().toISOString(),
          clinicalFeedback: notes,
          finalImpressionOverride: override,
          preliminarySignoffAcknowledged: true,
        };
        setReviewStatus(review);
        return true;
      } finally {
        setIsProcessing(false);
      }
    },
    []
  );

  const saveToHistory = useCallback(async (): Promise<AnalysisRecord> => {
    const record: AnalysisRecord = {
      analysisId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: reviewStatus.decision === 'ACCEPTED' ? 'completed' : 'in_progress',
      originalImage,
      originalFileName: originalFileName || `${analysisId}.png`,
      validatedImage,
      qualityStatus,
      preprocessingStatus,
      anatomy,
      projection,
      bodySide,
      routingResult,
      prediction,
      confidence,
      visionResult,
      explanation,
      evidenceStatus,
      structuredFindings,
      generatedReport,
      safetyStatus,
      reviewStatus,
    };

    await historyService.saveAnalysis(record);
    return record;
  }, [
    analysisId,
    originalImage,
    originalFileName,
    validatedImage,
    qualityStatus,
    preprocessingStatus,
    anatomy,
    projection,
    bodySide,
    routingResult,
    prediction,
    confidence,
    visionResult,
    explanation,
    evidenceStatus,
    structuredFindings,
    generatedReport,
    safetyStatus,
    reviewStatus,
  ]);

  return (
    <AnalysisContext.Provider
      value={{
        analysisId,
        originalImage,
        originalFileName,
        validatedImage,
        qualityStatus,
        preprocessingStatus,
        anatomy,
        projection,
        bodySide,
        routingResult,
        prediction,
        confidence,
        visionResult,
        explanation,
        evidenceStatus,
        structuredFindings,
        generatedReport,
        safetyStatus,
        reviewStatus,
        activeStep,
        isProcessing,
        pipelineError,
        setActiveStep,
        resetAnalysis,
        loadPreset,
        loadFromRecord,
        setImageUpload,
        runQualityCheck,
        runPreprocessing,
        runRouting,
        runVisionInference,
        runExplainability,
        runEvidenceVerification,
        runStructuredFindings,
        runReportGeneration,
        runSafetyCheck,
        submitReview,
        saveToHistory,
      }}
    >
      {children}
    </AnalysisContext.Provider>
  );
};

export const useAnalysis = () => {
  const context = useContext(AnalysisContext);
  if (!context) {
    throw new Error('useAnalysis must be used within an AnalysisProvider');
  }
  return context;
};
