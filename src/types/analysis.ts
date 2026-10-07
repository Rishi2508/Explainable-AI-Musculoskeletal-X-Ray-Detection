export type MuraAnatomyRegion =
  | 'wrist'
  | 'elbow'
  | 'finger'
  | 'forearm'
  | 'hand'
  | 'humerus'
  | 'shoulder';

export type RadiographicProjection = 'AP' | 'Lateral' | 'PA' | 'Oblique' | 'Unknown';

export type BodySide = 'Left' | 'Right' | 'Bilateral' | 'Unspecified';

export type AbnormalityPrediction = 'Normal' | 'Abnormal';

export interface ImageValidationDetails {
  isValid: boolean;
  fileFormat: string;
  fileSizeBytes: number;
  width: number;
  height: number;
  isReadable: boolean;
  errors: string[];
}

export interface ImageQualityMetrics {
  passed: boolean;
  blurScore: number; // 0 (blurry) - 100 (crisp)
  resolutionScore: number;
  contrastScore: number;
  brightnessScore: number;
  cropIntegrityScore: number;
  details: {
    blurAcceptable: boolean;
    resolutionAcceptable: boolean;
    contrastAcceptable: boolean;
    cropAcceptable: boolean;
    formatSupported: boolean;
  };
  rejectionReason?: string;
}

export interface PreprocessingPipelineStep {
  name: string;
  description: string;
  status: 'pending' | 'processing' | 'completed' | 'skipped';
  configValue: string;
}

export interface PreprocessingState {
  completed: boolean;
  grayscaleApplied: boolean;
  targetResolution: string; // e.g., "512x512"
  intensityNormalized: boolean;
  claheEnhanced: boolean; // Contrast limited adaptive histogram equalization
  noiseFilterApplied: boolean;
  tensorShape: string; // e.g., "[1, 3, 512, 512]"
  preprocessedImageUrl?: string;
  steps: PreprocessingPipelineStep[];
}

export interface RoutingResult {
  detectedRegion: MuraAnatomyRegion;
  regionConfidence: number; // 0.0 - 1.0
  detectedProjection: RadiographicProjection;
  projectionConfidence: number;
  detectedSide: BodySide;
  sideConfidence: number;
  requiresManualConfirmation: boolean;
  manualOverrideUsed: boolean;
  selectedPipelineModel: string;
}

export interface VisionPredictionResult {
  prediction: AbnormalityPrediction;
  confidence: number; // 0.0 - 1.0 (e.g. 0.94)
  normalProbability: number;
  abnormalProbability: number;
  modelArchitecture: string; // "DenseNet-169 (MURA Pre-trained Backbone)"
  featureDimension: number;
  inferenceTimeMs: number;
  timestamp: string;
}

export type ExplainabilityMethod = 'Grad-CAM' | 'Grad-CAM++' | 'Saliency Map' | 'Attention Map';

export interface ExplainabilityArtifact {
  method: ExplainabilityMethod;
  heatmapImageUrl: string;
  overlayOpacity: number;
  peakActivationCoordinates: { x: number; y: number };
  attentionConcentrationRatio: number;
  explanationSummary: string;
  disclaimer: string; // "Model explanation reflects neural attention gradients and does NOT constitute ground-truth anatomical localization."
}

export type EvidenceVerificationStatus = 'VERIFIED_CONSISTENT' | 'FLAGGED_INCONSISTENT' | 'LOW_CONFIDENCE_GATE';

export interface EvidenceVerificationResult {
  status: EvidenceVerificationStatus;
  consistencyScore: number; // 0.0 - 1.0
  isConsistentWithPrediction: boolean;
  passedSafetyGate: boolean;
  verificationNotes: string[];
}

export interface StructuredFinding {
  caseId: string;
  anatomicalRegion: MuraAnatomyRegion;
  projection: RadiographicProjection;
  bodySide: BodySide;
  abnormalityStatus: AbnormalityPrediction;
  confidence: number;
  modelArchitecture: string;
  explainabilityMethod: ExplainabilityMethod;
  evidenceStatus: EvidenceVerificationStatus;
  timestamp: string;
  clinicalCaveat: string;
}

export interface DraftGenAiReport {
  reportId: string;
  reportTitle: string;
  clinicalIndication: string;
  studyTechnique: string;
  findings: string[];
  impression: string;
  recommendations: string[];
  generationPromptSummary: string;
  temperature: number;
  lexicalStrictnessPassed: boolean;
  disclaimer: string;
}

export interface ReportSafetyCheckResult {
  passed: boolean;
  hallucinationDetected: boolean;
  unsupportedClaims: string[];
  faithfulnessScore: number; // 0.0 - 1.0
  consistencyWithStructuredFindings: boolean;
  forbiddenDiagnosesChecked: string[]; // e.g. "comminuted compound fracture", "tumor staging" which are out of MURA scope
  statusMessage: string;
}

export type HumanReviewDecision = 'UNREVIEWED' | 'ACCEPTED' | 'MODIFIED' | 'REJECTED';

export interface HumanReviewResult {
  decision: HumanReviewDecision;
  reviewerName: string;
  reviewerRole: string;
  reviewedAt?: string;
  clinicalFeedback?: string;
  finalImpressionOverride?: string;
  preliminarySignoffAcknowledged: boolean;
}

export interface AnalysisRecord {
  analysisId: string;
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'in_progress' | 'completed' | 'flagged';
  
  // Image assets
  originalImage: string; // Data URL or asset path
  originalFileName: string;
  validatedImage: ImageValidationDetails | null;
  
  // Pipeline checkpoints
  qualityStatus: ImageQualityMetrics | null;
  preprocessingStatus: PreprocessingState | null;
  anatomy: MuraAnatomyRegion | null;
  projection: RadiographicProjection;
  bodySide: BodySide;
  routingResult: RoutingResult | null;
  
  // Vision & Explainability
  prediction: AbnormalityPrediction | null;
  confidence: number | null;
  visionResult: VisionPredictionResult | null;
  explanation: ExplainabilityArtifact | null;
  evidenceStatus: EvidenceVerificationResult | null;
  
  // Structured findings & GenAI
  structuredFindings: StructuredFinding | null;
  generatedReport: DraftGenAiReport | null;
  safetyStatus: ReportSafetyCheckResult | null;
  
  // Human Review
  reviewStatus: HumanReviewResult;
}
