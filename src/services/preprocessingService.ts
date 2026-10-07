import { IPreprocessingService } from '../types/services';
import { PreprocessingState } from '../types/analysis';

export class MockPreprocessingService implements IPreprocessingService {
  async preprocessImage(
    imageUrl: string,
    options?: { applyClahe?: boolean; applyDenoise?: boolean; targetSize?: number }
  ): Promise<PreprocessingState> {
    await new Promise((resolve) => setTimeout(resolve, 600));

    const targetSize = options?.targetSize || 512;
    const clahe = options?.applyClahe !== false;
    const denoise = options?.applyDenoise !== false;

    return {
      completed: true,
      grayscaleApplied: true,
      targetResolution: `${targetSize}x${targetSize}`,
      intensityNormalized: true,
      claheEnhanced: clahe,
      noiseFilterApplied: denoise,
      tensorShape: `[1, 3, ${targetSize}, ${targetSize}]`,
      preprocessedImageUrl: imageUrl, // Can be fed to vision
      steps: [
        {
          name: 'Grayscale & Channel Handling',
          description: 'Single-channel normalization replicated to 3 RGB channels for backbone input.',
          status: 'completed',
          configValue: '3-Channel Replicated',
        },
        {
          name: 'Bicubic Spatial Resampling',
          description: `Interpolated to fixed matrix dimensions of ${targetSize}x${targetSize} pixels.`,
          status: 'completed',
          configValue: `${targetSize}x${targetSize}`,
        },
        {
          name: 'Intensity Standardisation',
          description: 'Z-score normalization (zero-mean, unit-standard deviation across pixel intensity array).',
          status: 'completed',
          configValue: 'μ=0.00, σ=1.00',
        },
        {
          name: 'CLAHE Contrast Optimization',
          description: 'Contrast Limited Adaptive Histogram Equalization with 2.0 clip limit on 8x8 grids.',
          status: clahe ? 'completed' : 'skipped',
          configValue: clahe ? 'clip=2.0, tile=8x8' : 'Disabled',
        },
        {
          name: 'Noise Suppression',
          description: 'Median smoothing filter preserving high-contrast cortical edge gradients.',
          status: denoise ? 'completed' : 'skipped',
          configValue: denoise ? 'Median r=1px' : 'Disabled',
        },
        {
          name: 'Tensor Assembly',
          description: 'Floating point tensor float32 batch formatted.',
          status: 'completed',
          configValue: `[1, 3, ${targetSize}, ${targetSize}] float32`,
        },
      ],
    };
  }
}

export const preprocessingService = new MockPreprocessingService();
