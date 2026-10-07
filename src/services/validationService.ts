import { IValidationService } from '../types/services';
import { ImageValidationDetails } from '../types/analysis';

export class MockValidationService implements IValidationService {
  async validateImage(fileOrUrl: File | string): Promise<ImageValidationDetails> {
    await new Promise((resolve) => setTimeout(resolve, 400));

    if (typeof fileOrUrl === 'string') {
      // It's a data URL or image path
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const width = img.naturalWidth || 512;
          const height = img.naturalHeight || 512;
          const isSvg = fileOrUrl.startsWith('data:image/svg+xml');
          const isPng = fileOrUrl.startsWith('data:image/png');
          const isJpg = fileOrUrl.startsWith('data:image/jpeg');

          const errors: string[] = [];
          if (width < 256 || height < 256) {
            errors.push('Resolution below minimum dimension threshold (256x256 required).');
          }

          resolve({
            isValid: errors.length === 0,
            fileFormat: isSvg ? 'image/svg+xml' : isPng ? 'image/png' : isJpg ? 'image/jpeg' : 'image/radiograph',
            fileSizeBytes: 1240000,
            width,
            height,
            isReadable: true,
            errors,
          });
        };
        img.onerror = () => {
          resolve({
            isValid: false,
            fileFormat: 'unknown',
            fileSizeBytes: 0,
            width: 0,
            height: 0,
            isReadable: false,
            errors: ['Corrupted or unreadable image header.'],
          });
        };
        img.src = fileOrUrl;
      });
    }

    const file = fileOrUrl;
    const errors: string[] = [];
    const validTypes = ['image/jpeg', 'image/png', 'image/dicom', 'application/dicom', 'image/svg+xml'];

    if (!validTypes.includes(file.type) && !file.name.endsWith('.dcm')) {
      errors.push(`Unsupported file format '${file.type || 'unknown'}'. Please upload PNG, JPEG, or DICOM.`);
    }

    if (file.size > 25 * 1024 * 1024) {
      errors.push(`File size ${(file.size / 1024 / 1024).toFixed(1)}MB exceeds 25MB maximum limit.`);
    }

    return {
      isValid: errors.length === 0,
      fileFormat: file.type || 'image/png',
      fileSizeBytes: file.size,
      width: 512,
      height: 512,
      isReadable: true,
      errors,
    };
  }
}

export const validationService = new MockValidationService();
