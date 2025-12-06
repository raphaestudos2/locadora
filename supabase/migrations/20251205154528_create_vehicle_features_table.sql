/*
  # Create Vehicle Features Table

  1. New Tables
    - `vehicle_features`
      - `id` (uuid, primary key) - Unique identifier
      - `name` (text, unique) - Feature name (e.g., "Ar Condicionado")
      - `description` (text, nullable) - Optional description
      - `active` (boolean) - Whether the feature is active/available
      - `display_order` (integer) - Order for displaying features
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  2. Security
    - Enable RLS on `vehicle_features` table
    - Public can view active features
    - Authenticated users can manage features

  3. Initial Data
    - Populate with common vehicle features from config
*/

CREATE TABLE IF NOT EXISTS vehicle_features (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text,
  active boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE vehicle_features ENABLE ROW LEVEL SECURITY;

-- Public can view active features
CREATE POLICY "Public can view active features"
  ON vehicle_features
  FOR SELECT
  TO public
  USING (active = true);

-- Anon can view active features
CREATE POLICY "Anon can view active features"
  ON vehicle_features
  FOR SELECT
  TO anon
  USING (active = true);

-- Authenticated can view all features
CREATE POLICY "Authenticated can view all features"
  ON vehicle_features
  FOR SELECT
  TO authenticated
  USING (true);

-- Authenticated can create features
CREATE POLICY "Authenticated can create features"
  ON vehicle_features
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Authenticated can update features
CREATE POLICY "Authenticated can update features"
  ON vehicle_features
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Authenticated can delete features
CREATE POLICY "Authenticated can delete features"
  ON vehicle_features
  FOR DELETE
  TO authenticated
  USING (true);

-- Create index on name for faster lookups
CREATE INDEX IF NOT EXISTS idx_vehicle_features_name ON vehicle_features(name);

-- Create index on active for filtering
CREATE INDEX IF NOT EXISTS idx_vehicle_features_active ON vehicle_features(active);

-- Create trigger to update updated_at
CREATE OR REPLACE FUNCTION update_vehicle_features_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS vehicle_features_updated_at_trigger ON vehicle_features;
CREATE TRIGGER vehicle_features_updated_at_trigger
  BEFORE UPDATE ON vehicle_features
  FOR EACH ROW
  EXECUTE FUNCTION update_vehicle_features_updated_at();

-- Insert initial features
INSERT INTO vehicle_features (name, display_order) VALUES
  ('Ar Condicionado', 1),
  ('Direção Hidráulica', 2),
  ('Direção Elétrica', 3),
  ('Vidros Elétricos', 4),
  ('Travas Elétricas', 5),
  ('Alarme', 6),
  ('Air Bag', 7),
  ('Air Bag Duplo', 8),
  ('ABS', 9),
  ('Câmera de Ré', 10),
  ('Sensor de Estacionamento', 11),
  ('Controle de Tração', 12),
  ('Controle de Estabilidade', 13),
  ('Freios ABS', 14),
  ('Ar Quente', 15),
  ('Desembaçador Traseiro', 16),
  ('Limpador Traseiro', 17),
  ('Rádio', 18),
  ('CD Player', 19),
  ('MP3 Player', 20),
  ('Bluetooth', 21),
  ('USB', 22),
  ('Entrada Auxiliar', 23),
  ('Sistema de Som Premium', 24),
  ('Teto Solar', 25),
  ('Banco de Couro', 26),
  ('Banco com Regulagem Elétrica', 27),
  ('Bancos Aquecidos', 28),
  ('Volante Multifuncional', 29),
  ('Computador de Bordo', 30),
  ('Piloto Automático', 31),
  ('Controle Automático de Velocidade', 32),
  ('Rodas de Liga Leve', 33),
  ('Faróis de Neblina', 34),
  ('Faróis de Xenon', 35),
  ('Faróis LED', 36),
  ('Retrovisores Elétricos', 37),
  ('Retrovisores Rebatíveis', 38),
  ('Chave Presencial', 39),
  ('Partida sem Chave', 40),
  ('GPS/Navegação', 41),
  ('Sistema Start-Stop', 42),
  ('Controle de Velocidade Adaptativo', 43),
  ('Assistente de Frenagem', 44),
  ('Detector de Ponto Cego', 45),
  ('Alerta de Colisão', 46),
  ('Carregador Sem Fio', 47)
ON CONFLICT (name) DO NOTHING;
