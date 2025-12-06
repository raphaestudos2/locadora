/*
  # Create vehicles table

  1. New Tables
    - `vehicles`
      - `id` (uuid, primary key) - Unique identifier
      - `brand` (text) - Brand/manufacturer of the vehicle
      - `model` (text) - Model name
      - `year` (integer) - Manufacturing year
      - `license_plate` (text, unique) - License plate number
      - `category` (text) - Vehicle category (SUV, sedan, etc)
      - `transmission` (text) - Transmission type (manual, automatic)
      - `fuel` (text) - Fuel type (gasoline, diesel, flex)
      - `seats` (integer) - Number of seats
      - `daily_rate` (decimal) - Daily rental rate
      - `color` (text) - Vehicle color
      - `mileage` (integer) - Current mileage
      - `features` (text[]) - Array of features
      - `available` (boolean) - Availability status
      - `image_url` (text) - URL for vehicle image
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  2. Security
    - Enable RLS on `vehicles` table
    - Add policy for authenticated users to read all vehicles
    - Add policy for authenticated users to insert vehicles
    - Add policy for authenticated users to update vehicles
    - Add policy for authenticated users to delete vehicles
    
  3. Notes
    - All admin users can manage vehicles
    - Vehicles are visible to all authenticated users for rental purposes
    - License plate must be unique to prevent duplicates
*/

CREATE TABLE IF NOT EXISTS vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand text NOT NULL,
  model text NOT NULL,
  year integer NOT NULL CHECK (year >= 1900 AND year <= 2100),
  license_plate text UNIQUE NOT NULL,
  category text NOT NULL DEFAULT 'Sedan',
  transmission text NOT NULL DEFAULT 'Manual',
  fuel text NOT NULL DEFAULT 'Gasolina',
  seats integer NOT NULL DEFAULT 5 CHECK (seats > 0 AND seats <= 20),
  daily_rate decimal(10,2) NOT NULL CHECK (daily_rate >= 0),
  color text NOT NULL DEFAULT 'Prata',
  mileage integer NOT NULL DEFAULT 0 CHECK (mileage >= 0),
  features text[] DEFAULT ARRAY[]::text[],
  available boolean NOT NULL DEFAULT true,
  image_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can view all vehicles
CREATE POLICY "Authenticated users can view vehicles"
  ON vehicles
  FOR SELECT
  TO authenticated
  USING (true);

-- Policy: Authenticated users can insert vehicles
CREATE POLICY "Authenticated users can insert vehicles"
  ON vehicles
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policy: Authenticated users can update vehicles
CREATE POLICY "Authenticated users can update vehicles"
  ON vehicles
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policy: Authenticated users can delete vehicles
CREATE POLICY "Authenticated users can delete vehicles"
  ON vehicles
  FOR DELETE
  TO authenticated
  USING (true);

-- Create index on license_plate for faster lookups
CREATE INDEX IF NOT EXISTS idx_vehicles_license_plate ON vehicles(license_plate);

-- Create index on available for filtering
CREATE INDEX IF NOT EXISTS idx_vehicles_available ON vehicles(available);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_vehicles_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS vehicles_updated_at_trigger ON vehicles;
CREATE TRIGGER vehicles_updated_at_trigger
  BEFORE UPDATE ON vehicles
  FOR EACH ROW
  EXECUTE FUNCTION update_vehicles_updated_at();