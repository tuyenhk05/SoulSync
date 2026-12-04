import { Injectable } from '@nestjs/common';

export interface MediaUploadSlot {
  objectKey: string;
  publicUrl: string;
  provider: 'cloudflare-r2' | 'local-placeholder';
}

/**
 * Adapter lưu trữ Media (ảnh đại diện, nhật ký thoại voice note, âm thanh nền)
 * hướng tới Cloudflare R2 (10GB miễn phí, $0 phí Egress).
 */
@Injectable()
export class R2StorageService {
  private readonly publicBase = process.env.R2_PUBLIC_URL;
  private readonly bucket = process.env.R2_BUCKET_NAME || 'soulsync-media';

  createMediaReference(folder: 'avatars' | 'voices' | 'ambient', filename: string): MediaUploadSlot {
    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    const objectKey = `${folder}/${Date.now()}-${safeName}`;
    if (this.publicBase) {
      return {
        objectKey,
        publicUrl: `${this.publicBase.replace(/\/$/, '')}/${objectKey}`,
        provider: 'cloudflare-r2',
      };
    }
    return {
      objectKey,
      publicUrl: `/media/${this.bucket}/${objectKey}`,
      provider: 'local-placeholder',
    };
  }
}
