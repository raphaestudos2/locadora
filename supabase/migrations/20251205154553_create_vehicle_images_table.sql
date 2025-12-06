/*
  # Create Vehicle Images Table

  1. New Tables
    - `vehicle_images`
      - `id` (uuid, primary key) - Unique identifier
      - `vehicle_id` (uuid, foreign key) - Reference to vehicles table
      - `image_url` (text) - Image URL
      - `display_order` (integer) - Order for displaying images (1-3)
      - `is_primary` (boolean) - Whether this is the primary image
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  2. Constraints
    - Maximum 3 images per vehicle
    - Display order must be 1, 2, or 3
    - Only one primary image per vehicle

  3. Security
    - Enable RLS on `vehicle_images` table
    - Public can view all images
    - Authenticated users can manage images

  4. Notes
    - When a vehicle is deleted, its images are deleted too (CASCADE)
    - Primary image is shown first in listings
*/

CREATE TABLE IF NOT EXISTS vehicle_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id uuid NOT NULL,
  image_url text NOT NULL,
  display_order integer NOT NULL DEFAULT 1 CHECK (display_order >= 1 AND display_order <= 3),
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT fk_vehicle_images_vehicle
    FOREIGN KEY (vehicle_id)
    REFERENCES vehicles(id)
    ON DELETE CASCADE
);

-- Enable RLS
ALTER TABLE vehicle_images ENABLE ROW LEVEL SECURITY;

-- Public can view all images
CREATE POLICY "Public can view vehicle images"
  ON vehicle_images
  FOR SELECT
  TO public
  USING (true);

-- Anon can view all images
CREATE POLICY "Anon can view vehicle images"
  ON vehicle_images
  FOR SELECT
  TO anon
  USING (true);

-- Authenticated can create images
CREATE POLICY "Authenticated can create vehicle images"
  ON vehicle_images
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Authenticated can update images
CREATE POLICY "Authenticated can update vehicle images"
  ON vehicle_images
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Authenticated can delete images
CREATE POLICY "Authenticated can delete vehicle images"
  ON vehicle_images
  FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_vehicle_images_vehicle_id ON vehicle_images(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_vehicle_images_is_primary ON vehicle_images(is_primary);
CREATE INDEX IF NOT EXISTS idx_vehicle_images_display_order ON vehicle_images(display_order);

-- Create trigger to update updated_at
CREATE OR REPLACE FUNCTION update_vehicle_images_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS vehicle_images_updated_at_trigger ON vehicle_images;
CREATE TRIGGER vehicle_images_updated_at_trigger
  BEFORE UPDATE ON vehicle_images
  FOR EACH ROW
  EXECUTE FUNCTION update_vehicle_images_updated_at();

-- Function to ensure only one primary image per vehicle
CREATE OR REPLACE FUNCTION ensure_single_primary_image()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_primary = true THEN
    UPDATE vehicle_images
    SET is_primary = false
    WHERE vehicle_id = NEW.vehicle_id
      AND id != NEW.id
      AND is_primary = true;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS ensure_single_primary_image_trigger ON vehicle_images;
CREATE TRIGGER ensure_single_primary_image_trigger
  BEFORE INSERT OR UPDATE ON vehicle_images
  FOR EACH ROW
  EXECUTE FUNCTION ensure_single_primary_image();

-- Function to enforce maximum 3 images per vehicle
CREATE OR REPLACE FUNCTION check_max_images_per_vehicle()
RETURNS TRIGGER AS $$
DECLARE
  image_count integer;
BEGIN
  SELECT COUNT(*) INTO image_count
  FROM vehicle_images
  WHERE vehicle_id = NEW.vehicle_id;

  IF image_count >= 3 THEN
    RAISE EXCEPTION 'Máximo de 3 imagens por veículo atingido';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS check_max_images_trigger ON vehicle_images;
CREATE TRIGGER check_max_images_trigger
  BEFORE INSERT ON vehicle_images
  FOR EACH ROW
  EXECUTE FUNCTION check_max_images_per_vehicle();

-- Migrate existing vehicle images to vehicle_images table
INSERT INTO vehicle_images (vehicle_id, image_url, display_order, is_primary)
SELECT id, image_url, 1, true
FROM vehicles
WHERE image_url IS NOT NULL AND image_url != ''
ON CONFLICT DO NOTHING;
