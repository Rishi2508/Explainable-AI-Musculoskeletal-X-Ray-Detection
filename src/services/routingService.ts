import { IRoutingService } from '../types/services';
import { RoutingResult, MuraAnatomyRegion, RadiographicProjection, BodySide } from '../types/analysis';

export class MockRoutingService implements IRoutingService {
  async routeAnatomy(
    _imageUrl: string,
    manualOverride?: { anatomy?: MuraAnatomyRegion; projection?: RadiographicProjection; bodySide?: BodySide }
  ): Promise<RoutingResult> {
    await new Promise((resolve) => setTimeout(resolve, 450));

    if (manualOverride && manualOverride.anatomy) {
      return {
        detectedRegion: manualOverride.anatomy,
        regionConfidence: 1.0,
        detectedProjection: manualOverride.projection || 'PA',
        projectionConfidence: 1.0,
        detectedSide: manualOverride.bodySide || 'Right',
        sideConfidence: 1.0,
        requiresManualConfirmation: false,
        manualOverrideUsed: true,
        selectedPipelineModel: `DenseNet-169-MURA-${manualOverride.anatomy.toUpperCase()}-V2`,
      };
    }

    // Default detection
    const region: MuraAnatomyRegion = 'wrist';
    const regionConfidence = 0.98;
    const projection: RadiographicProjection = 'PA';
    const side: BodySide = 'Right';

    return {
      detectedRegion: region,
      regionConfidence,
      detectedProjection: projection,
      projectionConfidence: 0.94,
      detectedSide: side,
      sideConfidence: 0.92,
      requiresManualConfirmation: regionConfidence < 0.85,
      manualOverrideUsed: false,
      selectedPipelineModel: `DenseNet-169-MURA-${region.toUpperCase()}-V2`,
    };
  }
}

export const routingService = new MockRoutingService();
