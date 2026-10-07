import { IQualityService } from '../types/services';
import { ImageQualityMetrics } from '../types/analysis';

export class MockQualityService implements IQualityService {
  async assessQuality(_imageUrl: string): Promise<ImageQualityMetrics> {
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Realistic assessment values
    const blurScore = 93;
    const resolutionScore = 96;
    const contrastScore = 88;
    const brightnessScore = 91;
    const cropIntegrityScore = 95;

    return {
      passed: true,
      blurScore,
      resolutionScore,
      contrastScore,
      brightnessScore,
      cropIntegrityScore,
      details: {
        blurAcceptable: blurScore >= 70,
        resolutionAcceptable: resolutionScore >= 75,
        contrastAcceptable: contrastScore >= 60,
        cropAcceptable: cropIntegrityScore >= 70,
        formatSupported: true,
      },
    };
  }
}

export const qualityService = new MockQualityService();
