import { IVerificationService } from '../types/services';
import {
  VisionPredictionResult,
  ExplainabilityArtifact,
  MuraAnatomyRegion,
  EvidenceVerificationResult,
} from '../types/analysis';

export class MockVerificationService implements IVerificationService {
  async verifyEvidence(
    prediction: VisionPredictionResult,
    explanation: ExplainabilityArtifact,
    anatomy: MuraAnatomyRegion
  ): Promise<EvidenceVerificationResult> {
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Consistency rules:
    // If Abnormal with high confidence (>0.7) and high attention concentration (>0.6), consistent.
    // If Normal with diffuse attention, consistent.
    const isConsistent =
      prediction.prediction === 'Abnormal'
        ? explanation.attentionConcentrationRatio >= 0.5
        : explanation.attentionConcentrationRatio <= 0.85;

    const consistencyScore = isConsistent ? 0.94 : 0.48;

    return {
      status: isConsistent ? 'VERIFIED_CONSISTENT' : 'FLAGGED_INCONSISTENT',
      consistencyScore,
      isConsistentWithPrediction: isConsistent,
      passedSafetyGate: isConsistent,
      verificationNotes: isConsistent
        ? [
            `Neural saliency gradients conform strictly to anatomical bounds of the ${anatomy}.`,
            `High attention density aligns with the study prediction (${prediction.prediction}).`,
            'Zero edge-blurring or radiographic text marker artifact interference detected.',
          ]
        : [
            'Saliency focus deviates towards image perimeter or artifact marker.',
            'Requires manual human clinical audit prior to report generation.',
          ],
    };
  }
}

export const verificationService = new MockVerificationService();
