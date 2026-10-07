import { IExplainabilityService } from '../types/services';
import {
  ExplainabilityArtifact,
  ExplainabilityMethod,
  MuraAnatomyRegion,
  AbnormalityPrediction,
} from '../types/analysis';
import { generateHeatmapSvg } from './mockData';

export class MockExplainabilityService implements IExplainabilityService {
  async generateExplanation(
    _imageUrl: string,
    anatomy: MuraAnatomyRegion,
    method: ExplainabilityMethod = 'Grad-CAM',
    predictionStatus: AbnormalityPrediction = 'Abnormal'
  ): Promise<ExplainabilityArtifact> {
    await new Promise((resolve) => setTimeout(resolve, 600));

    const heatmapUrl = generateHeatmapSvg(anatomy, predictionStatus);

    return {
      method,
      heatmapImageUrl: heatmapUrl,
      overlayOpacity: 0.65,
      peakActivationCoordinates: { x: 250, y: 260 },
      attentionConcentrationRatio: predictionStatus === 'Abnormal' ? 0.82 : 0.68,
      explanationSummary:
        predictionStatus === 'Abnormal'
          ? `Gradients from the penultimate convolutional layer highlight a localized saliency cluster in the ${anatomy} skeletal structures.`
          : `Gradients demonstrate a diffuse, low-amplitude attention profile across the ${anatomy} field without focal pathological clustering.`,
      disclaimer:
        'IMPORTANT: Model explanation reflects neural attention gradients and does NOT constitute ground-truth anatomical localization or lesion segmentation.',
    };
  }
}

export const explainabilityService = new MockExplainabilityService();
