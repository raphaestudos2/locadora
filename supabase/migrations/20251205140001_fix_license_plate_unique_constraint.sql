/*
  # Ajuste da Constraint de Placa Única
  
  Esta migração modifica a constraint UNIQUE da coluna license_plate
  para permitir múltiplos veículos sem placa (vazia ou NULL),
  mas mantém a unicidade para placas preenchidas.
  
  1. Remove a constraint UNIQUE original
  2. Adiciona uma constraint UNIQUE parcial que só aplica quando license_plate não é vazio
*/

-- Remove a constraint UNIQUE existente
ALTER TABLE vehicles 
DROP CONSTRAINT IF EXISTS vehicles_license_plate_key;

-- Adiciona uma constraint UNIQUE parcial
-- Só aplica a unicidade quando license_plate não é vazio e não é NULL
CREATE UNIQUE INDEX vehicles_license_plate_unique_idx 
ON vehicles (license_plate) 
WHERE license_plate IS NOT NULL AND license_plate != '';