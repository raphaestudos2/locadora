/*
  # Simplificação das Políticas de Veículos
  
  Esta migração simplifica as políticas RLS para a tabela vehicles,
  permitindo que qualquer usuário autenticado possa gerenciar veículos.
  
  1. Remove todas as políticas existentes
  2. Cria novas políticas simples:
     - Público pode visualizar veículos disponíveis
     - Usuários autenticados podem criar veículos
     - Usuários autenticados podem atualizar veículos
     - Usuários autenticados podem deletar veículos
*/

-- Drop todas as políticas existentes na tabela vehicles
DROP POLICY IF EXISTS "Public can view available vehicles" ON vehicles;
DROP POLICY IF EXISTS "Authenticated users can manage vehicles" ON vehicles;
DROP POLICY IF EXISTS "Authenticated users can insert vehicles" ON vehicles;
DROP POLICY IF EXISTS "Authenticated users can update vehicles" ON vehicles;
DROP POLICY IF EXISTS "Authenticated users can delete vehicles" ON vehicles;
DROP POLICY IF EXISTS "Admins can view all vehicles" ON vehicles;
DROP POLICY IF EXISTS "Admins can create vehicles" ON vehicles;
DROP POLICY IF EXISTS "Admins can update vehicles" ON vehicles;
DROP POLICY IF EXISTS "Admins can delete vehicles" ON vehicles;
DROP POLICY IF EXISTS "Public can insert vehicles (TEMP)" ON vehicles;
DROP POLICY IF EXISTS "Public can update vehicles (TEMP)" ON vehicles;
DROP POLICY IF EXISTS "Public can delete vehicles (TEMP)" ON vehicles;

-- Certifica que RLS está habilitado
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;

-- Política para visualização pública de veículos disponíveis
CREATE POLICY "Public can view vehicles"
  ON vehicles
  FOR SELECT
  USING (true);

-- Política para usuários autenticados criarem veículos
CREATE POLICY "Authenticated users can create vehicles"
  ON vehicles
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Política para usuários autenticados atualizarem veículos
CREATE POLICY "Authenticated users can update vehicles"
  ON vehicles
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Política para usuários autenticados deletarem veículos
CREATE POLICY "Authenticated users can delete vehicles"
  ON vehicles
  FOR DELETE
  TO authenticated
  USING (true);