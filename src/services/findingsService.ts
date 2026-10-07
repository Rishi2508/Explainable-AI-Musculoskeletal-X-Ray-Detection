import { IFindingsService } from '../types/services';
import {
  StructuredFinding,
  MuraAnatomyRegion,
  RadiographicProjection,
  BodySide,
  VisionPredictionResult,
  ExplainabilityArtifact,
  EvidenceVerificationResult,
} from '../types/analysis';

export class MockFindingsService implements IFindingsService {
  async createStructuredFinding(
    caseId: string,
    anatomy: MuraAnatomyRegion,
    projection: RadiographicProjection,
    bodySide: BodySide,
    vision: VisionPredictionResult,
    explanation: ExplainabilityArtifact,
    verification: EvidenceVerificationResult
  ): Promise<StructuredFinding> {
    await new Promise((resolve) => setTimeout(resolve, 350));

    return {
      caseId,
      anatomicalRegion: anatomy,
      projection,
      bodySide,
      abnormalityStatus: vision.prediction,
      confidence: vision.confidence,
      modelArchitecture: vision.modelArchitecture,
      explainabilityMethod: explanation.method,
      evidenceStatus: verification.status,
      timestamp: new Date().toISOString(),
      clinicalCaveat:
        'Binary study-level screening derived from MURA dataset model. Out-of-scope conditions (fracture displacement grading, joint fluid quantification, oncologic staging) are not evaluated.',
    };
  }
}

export const findingsService = new MockFindingsService();
