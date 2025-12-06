import { supabase } from '../lib/supabase';

export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  license_plate: string;
  category: string;
  transmission: string;
  fuel: string;
  seats: number;
  daily_rate: number;
  color: string;
  mileage: number;
  features: string[];
  available: boolean;
  image_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateVehicleData {
  brand: string;
  model: string;
  year: number;
  license_plate: string;
  category: string;
  transmission: string;
  fuel: string;
  seats: number;
  daily_rate: number;
  color: string;
  mileage: number;
  features: string[];
  available: boolean;
  image_url?: string;
}

export interface UpdateVehicleData extends Partial<CreateVehicleData> {
  id: string;
}

export class VehicleService {
  static async getAll(): Promise<Vehicle[]> {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching vehicles:', error);
      throw error;
    }

    // Sync image_url with primary image from vehicle_images table
    if (data) {
      await this.syncVehicleImages(data);
    }

    return data || [];
  }

  private static async syncVehicleImages(vehicles: Vehicle[]): Promise<void> {
    for (const vehicle of vehicles) {
      try {
        const { data: primaryImage } = await supabase
          .from('vehicle_images')
          .select('image_url')
          .eq('vehicle_id', vehicle.id)
          .eq('is_primary', true)
          .maybeSingle();

        if (primaryImage && primaryImage.image_url !== vehicle.image_url) {
          vehicle.image_url = primaryImage.image_url;

          // Update the database to keep it in sync
          await supabase
            .from('vehicles')
            .update({ image_url: primaryImage.image_url })
            .eq('id', vehicle.id);
        }
      } catch (error) {
        console.error(`Error syncing images for vehicle ${vehicle.id}:`, error);
      }
    }
  }

  static async getById(id: string): Promise<Vehicle | null> {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching vehicle:', error);
      throw error;
    }

    return data;
  }

  static async getAvailable(): Promise<Vehicle[]> {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .eq('available', true)
      .order('brand', { ascending: true });

    if (error) {
      console.error('Error fetching available vehicles:', error);
      throw error;
    }

    // Sync image_url with primary image from vehicle_images table
    if (data) {
      await this.syncVehicleImages(data);
    }

    return data || [];
  }

  static async create(vehicleData: CreateVehicleData): Promise<Vehicle> {
    const { data, error } = await supabase
      .from('vehicles')
      .insert([vehicleData])
      .select()
      .single();

    if (error) {
      console.error('Error creating vehicle:', error);
      throw error;
    }

    return data;
  }

  static async update(id: string, vehicleData: Partial<CreateVehicleData>): Promise<Vehicle> {
    const { data, error } = await supabase
      .from('vehicles')
      .update(vehicleData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating vehicle:', error);
      throw error;
    }

    return data;
  }

  static async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('vehicles')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting vehicle:', error);
      throw error;
    }
  }

  static async checkLicensePlateExists(licensePlate: string, excludeId?: string): Promise<boolean> {
    let query = supabase
      .from('vehicles')
      .select('id')
      .eq('license_plate', licensePlate);

    if (excludeId) {
      query = query.neq('id', excludeId);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
      console.error('Error checking license plate:', error);
      return false;
    }

    return !!data;
  }
}
