import { supabase } from '../lib/supabase';

export interface VehicleFeature {
  id: string;
  name: string;
  description?: string;
  active: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface CreateVehicleFeatureData {
  name: string;
  description?: string;
  active?: boolean;
  display_order?: number;
}

export interface UpdateVehicleFeatureData extends Partial<CreateVehicleFeatureData> {
  id: string;
}

export class VehicleFeatureService {
  static async getAll(): Promise<VehicleFeature[]> {
    const { data, error } = await supabase
      .from('vehicle_features')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) {
      console.error('Error fetching vehicle features:', error);
      throw error;
    }

    return data || [];
  }

  static async getActive(): Promise<VehicleFeature[]> {
    const { data, error } = await supabase
      .from('vehicle_features')
      .select('*')
      .eq('active', true)
      .order('display_order', { ascending: true });

    if (error) {
      console.error('Error fetching active vehicle features:', error);
      throw error;
    }

    return data || [];
  }

  static async getById(id: string): Promise<VehicleFeature | null> {
    const { data, error } = await supabase
      .from('vehicle_features')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching vehicle feature:', error);
      throw error;
    }

    return data;
  }

  static async create(featureData: CreateVehicleFeatureData): Promise<VehicleFeature> {
    const { data, error } = await supabase
      .from('vehicle_features')
      .insert([{
        ...featureData,
        active: featureData.active ?? true,
        display_order: featureData.display_order ?? 0
      }])
      .select()
      .single();

    if (error) {
      console.error('Error creating vehicle feature:', error);
      throw error;
    }

    return data;
  }

  static async update(id: string, featureData: Partial<CreateVehicleFeatureData>): Promise<VehicleFeature> {
    const { data, error } = await supabase
      .from('vehicle_features')
      .update(featureData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating vehicle feature:', error);
      throw error;
    }

    return data;
  }

  static async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('vehicle_features')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting vehicle feature:', error);
      throw error;
    }
  }

  static async checkNameExists(name: string, excludeId?: string): Promise<boolean> {
    let query = supabase
      .from('vehicle_features')
      .select('id')
      .eq('name', name);

    if (excludeId) {
      query = query.neq('id', excludeId);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
      console.error('Error checking feature name:', error);
      return false;
    }

    return !!data;
  }
}
