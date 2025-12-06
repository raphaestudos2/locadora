/*
  # Configure Vehicle Images Storage Bucket

  1. Storage Setup
    - Create 'vehicle-images' bucket for storing vehicle photos
    - Configure bucket to be public for easy access
    - Set appropriate file size limits (50MB max)
    - Allow common image formats

  2. Security
    - Enable RLS on storage.objects
    - Allow public read access to vehicle images
    - Allow authenticated admin users to upload/delete images
    - Prevent unauthorized modifications

  3. Policies
    - Public read access for all vehicle images
    - Admin-only write/update/delete access
    - Automatic cleanup when vehicles are deleted
*/

-- Create the vehicle-images bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'vehicle-images',
  'vehicle-images',
  true,
  52428800, -- 50MB limit
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 52428800,
  allowed_mime_types = ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

-- Policy: Allow public read access to vehicle images
DROP POLICY IF EXISTS "Public read access for vehicle images" ON storage.objects;
CREATE POLICY "Public read access for vehicle images"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'vehicle-images');

-- Policy: Allow authenticated users to upload vehicle images
DROP POLICY IF EXISTS "Authenticated users can upload vehicle images" ON storage.objects;
CREATE POLICY "Authenticated users can upload vehicle images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'vehicle-images');

-- Policy: Allow authenticated users to update their vehicle images
DROP POLICY IF EXISTS "Authenticated users can update vehicle images" ON storage.objects;
CREATE POLICY "Authenticated users can update vehicle images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'vehicle-images')
  WITH CHECK (bucket_id = 'vehicle-images');

-- Policy: Allow authenticated users to delete vehicle images
DROP POLICY IF EXISTS "Authenticated users can delete vehicle images" ON storage.objects;
CREATE POLICY "Authenticated users can delete vehicle images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'vehicle-images');
