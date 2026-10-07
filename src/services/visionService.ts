import { IVisionService } from '../types/services';
import { VisionPredictionResult, MuraAnatomyRegion, AbnormalityPrediction } from '../types/analysis';

export class MockVisionService implements IVisionService {
  async predictAbnormality(
    _preprocessedImageUrl: string,
    anatomy: MuraAnatomyRegion,
    presetStatus?: AbnormalityPrediction
  ): Promise<VisionPredictionResult> {
    await new Promise((resolve) => setTimeout(resolve, 700));

    // Determine prediction based on input context or preset
    const prediction: AbnormalityPrediction = presetStatus || 'Abnormal';
    const confidence = prediction === 'Abnormal' ? 0.942 : 0.965;
    const normalProb = prediction === 'Normal' ? confidence : Number((1 - confidence).toFixed(3));
    const abnormalProb = prediction === 'Abnormal' ? confidence : Number((1 - confidence).toFixed(3));

    return {
      prediction,
      confidence,
      normalProbability: normalProb,
      abnormalProbability: abnormalProb,
      modelArchitecture: `DenseNet-169 (${anatomy.toUpperCase()} Region-Calibrated)`,
      featureDimension: 1664,
      inferenceTimeMs: 142,
      timestamp: new Date().toISOString(),
    };
  }
}

export const visionService = new MockVisionService();
