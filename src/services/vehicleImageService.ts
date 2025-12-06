import { supabase } from '../lib/supabase';

export interface VehicleImage {
  id: string;
  vehicle_id: string;
  image_url: string;
  display_order: number;
  is_primary: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateVehicleImageData {
  vehicle_id: string;
  image_url: string;
  display_order?: number;
  is_primary?: boolean;
}

export class VehicleImageService {
  static async getByVehicleId(vehicleId: string): Promise<VehicleImage[]> {
    const { data, error } = await supabase
      .from('vehicle_images')
      .select('*')
      .eq('vehicle_id', vehicleId)
      .order('display_order', { ascending: true });

    if (error) {
      console.error('Error fetching vehicle images:', error);
      throw error;
    }

    return data || [];
  }

  static async getPrimaryImage(vehicleId: string): Promise<VehicleImage | null> {
    const { data, error } = await supabase
      .from('vehicle_images')
      .select('*')
      .eq('vehicle_id', vehicleId)
      .eq('is_primary', true)
      .maybeSingle();

    if (error) {
      console.error('Error fetching primary image:', error);
      throw error;
    }

    return data;
  }

  static async create(imageData: CreateVehicleImageData): Promise<VehicleImage> {
    const images = await this.getByVehicleId(imageData.vehicle_id);

    if (images.length >= 3) {
      throw new Error('Máximo de 3 imagens por veículo atingido');
    }

    const nextOrder = images.length > 0
      ? Math.max(...images.map(img => img.display_order)) + 1
      : 1;

    const { data, error } = await supabase
      .from('vehicle_images')
      .insert([{
        ...imageData,
        display_order: imageData.display_order ?? nextOrder,
        is_primary: imageData.is_primary ?? (images.length === 0)
      }])
      .select()
      .single();

    if (error) {
      console.error('Error creating vehicle image:', error);
      throw error;
    }

    return data;
  }

  static async update(id: string, imageData: Partial<CreateVehicleImageData>): Promise<VehicleImage> {
    const { data, error } = await supabase
      .from('vehicle_images')
      .update(imageData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating vehicle image:', error);
      throw error;
    }

    return data;
  }

  static async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('vehicle_images')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting vehicle image:', error);
      throw error;
    }
  }

  static async deleteByVehicleId(vehicleId: string): Promise<void> {
    const { error } = await supabase
      .from('vehicle_images')
      .delete()
      .eq('vehicle_id', vehicleId);

    if (error) {
      console.error('Error deleting vehicle images:', error);
      throw error;
    }
  }

  static async setPrimaryImage(vehicleId: string, imageId: string): Promise<void> {
    await supabase
      .from('vehicle_images')
      .update({ is_primary: false })
      .eq('vehicle_id', vehicleId);

    const { error } = await supabase
      .from('vehicle_images')
      .update({ is_primary: true })
      .eq('id', imageId);

    if (error) {
      console.error('Error setting primary image:', error);
      throw error;
    }
  }

  static async reorderImages(vehicleId: string, imageOrders: { id: string; display_order: number }[]): Promise<void> {
    const updates = imageOrders.map(async ({ id, display_order }) => {
      return supabase
        .from('vehicle_images')
        .update({ display_order })
        .eq('id', id)
        .eq('vehicle_id', vehicleId);
    });

    await Promise.all(updates);
  }

  static async getImageCount(vehicleId: string): Promise<number> {
    const { count, error } = await supabase
      .from('vehicle_images')
      .select('*', { count: 'exact', head: true })
      .eq('vehicle_id', vehicleId);

    if (error) {
      console.error('Error counting vehicle images:', error);
      return 0;
    }

    return count || 0;
  }
}
