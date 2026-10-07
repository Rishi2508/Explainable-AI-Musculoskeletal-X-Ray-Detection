import { IUploadService } from '../types/services';
import { MuraAnatomyRegion } from '../types/analysis';
import { PRESET_STUDIES } from './mockData';

export class MockUploadService implements IUploadService {
  async uploadFile(file: File): Promise<{ url: string; fileName: string; sizeBytes: number }> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          url: reader.result as string,
          fileName: file.name,
          sizeBytes: file.size,
        });
      };
      reader.onerror = () => {
        reject(new Error('Failed to read image file buffer.'));
      };
      reader.readAsDataURL(file);
    });
  }

  async loadPreset(presetId: string): Promise<{ url: string; fileName: string; anatomy: MuraAnatomyRegion }> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const preset = PRESET_STUDIES.find((p) => p.id === presetId) || PRESET_STUDIES[0];
    return {
      url: preset.imageUrl,
      fileName: `${preset.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}.svg`,
      anatomy: preset.anatomy,
    };
  }
}

export const uploadService = new MockUploadService();
