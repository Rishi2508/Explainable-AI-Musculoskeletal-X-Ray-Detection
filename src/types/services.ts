import { User } from './auth';
import {
  AnalysisRecord,
  ImageValidationDetails,
  ImageQualityMetrics,
  PreprocessingState,
  RoutingResult,
  MuraAnatomyRegion,
  RadiographicProjection,
  BodySide,
  VisionPredictionResult,
  ExplainabilityArtifact,
  ExplainabilityMethod,
  EvidenceVerificationResult,
  StructuredFinding,
  DraftGenAiReport,
  ReportSafetyCheckResult,
  HumanReviewResult,
  HumanReviewDecision,
} from './analysis';

export interface LoginOptions {
  rememberMe?: boolean;
}

export interface IAuthService {
  login(usernameOrEmail: string, password: string, options?: LoginOptions): Promise<User>;
  getCurrentUser(): User | null;
  logout(): Promise<void>;
  validateSession(): boolean;
  expireSessionNow(): void;
}

export interface IUploadService {
  uploadFile(file: File): Promise<{ url: string; fileName: string; sizeBytes: number }>;
  loadPreset(presetId: string): Promise<{ url: string; fileName: string; anatomy: MuraAnatomyRegion }>;
}

export interface IValidationService {
  validateImage(fileOrUrl: File | string): Promise<ImageValidationDetails>;
}

export interface IQualityService {
  assessQuality(imageUrl: string): Promise<ImageQualityMetrics>;
}

export interface IPreprocessingService {
  preprocessImage(
    imageUrl: string,
    options?: { applyClahe?: boolean; applyDenoise?: boolean; targetSize?: number }
  ): Promise<PreprocessingState>;
}

export interface IRoutingService {
  routeAnatomy(
    imageUrl: string,
    manualOverride?: { anatomy?: MuraAnatomyRegion; projection?: RadiographicProjection; bodySide?: BodySide }
  ): Promise<RoutingResult>;
}

export interface IVisionService {
  predictAbnormality(
    preprocessedImageUrl: string,
    anatomy: MuraAnatomyRegion
  ): Promise<VisionPredictionResult>;
}

export interface IExplainabilityService {
  generateExplanation(
    imageUrl: string,
    anatomy: MuraAnatomyRegion,
    method: ExplainabilityMethod
  ): Promise<ExplainabilityArtifact>;
}

export interface IVerificationService {
  verifyEvidence(
    prediction: VisionPredictionResult,
    explanation: ExplainabilityArtifact,
    anatomy: MuraAnatomyRegion
  ): Promise<EvidenceVerificationResult>;
}

export interface IFindingsService {
  createStructuredFinding(
    caseId: string,
    anatomy: MuraAnatomyRegion,
    projection: RadiographicProjection,
    bodySide: BodySide,
    vision: VisionPredictionResult,
    explanation: ExplainabilityArtifact,
    verification: EvidenceVerificationResult
  ): Promise<StructuredFinding>;
}

export interface IReportService {
  generateDraftReport(
    findings: StructuredFinding,
    clinicalContext?: string
  ): Promise<DraftGenAiReport>;
}

export interface ISafetyService {
  verifyReportSafety(
    draftReport: DraftGenAiReport,
    findings: StructuredFinding
  ): Promise<ReportSafetyCheckResult>;
}

export interface IReviewService {
  submitReview(
    analysisId: string,
    decision: HumanReviewDecision,
    reviewerNotes: string,
    impressionOverride?: string
  ): Promise<HumanReviewResult>;
}

export interface IHistoryService {
  getAllAnalyses(): Promise<AnalysisRecord[]>;
  getAnalysisById(analysisId: string): Promise<AnalysisRecord | null>;
  saveAnalysis(analysis: AnalysisRecord): Promise<AnalysisRecord>;
  deleteAnalysis(analysisId: string): Promise<boolean>;
}
