import { supabase } from '../lib/supabase';

export class ImageUploadService {
  private static readonly BUCKET_NAME = 'vehicle-images';
  private static readonly MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
  private static readonly ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

  static validateImage(file: File): { valid: boolean; error?: string } {
    if (!this.ALLOWED_TYPES.includes(file.type)) {
      return {
        valid: false,
        error: 'Tipo de arquivo não permitido. Use JPEG, PNG, WEBP ou GIF.'
      };
    }

    if (file.size > this.MAX_FILE_SIZE) {
      return {
        valid: false,
        error: 'Arquivo muito grande. Tamanho máximo: 50MB.'
      };
    }

    return { valid: true };
  }

  static async uploadVehicleImage(file: File, vehicleId?: string): Promise<string> {
    const validation = this.validateImage(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${vehicleId || Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(this.BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      throw new Error('Erro ao fazer upload da imagem. Tente novamente.');
    }

    const { data: urlData } = supabase.storage
      .from(this.BUCKET_NAME)
      .getPublicUrl(filePath);

    return urlData.publicUrl;
  }

  static async deleteVehicleImage(imageUrl: string): Promise<void> {
    if (!imageUrl) return;

    try {
      const fileName = imageUrl.split('/').pop();
      if (!fileName) return;

      const { error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .remove([fileName]);

      if (error) {
        console.error('Error deleting image:', error);
      }
    } catch (error) {
      console.error('Error deleting image:', error);
    }
  }

  static async updateVehicleImage(oldImageUrl: string | undefined, newFile: File, vehicleId?: string): Promise<string> {
    if (oldImageUrl) {
      await this.deleteVehicleImage(oldImageUrl);
    }

    return await this.uploadVehicleImage(newFile, vehicleId);
  }

  static createImagePreview(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
}
