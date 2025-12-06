/*
  # Políticas de Segurança Permanentes para Gestão de Veículos

  ## Resumo
  Esta migração estabelece políticas de segurança permanentes que permitem aos administradores 
  autenticados gerenciar veículos, enquanto mantém o acesso público de leitura.

  ## Mudanças

  1. Políticas Removidas
     - Remove todas as políticas temporárias públicas (TEMP)
     - Remove a política genérica "Admins can manage vehicles" (ALL)

  2. Novas Políticas para Administradores
     - "Admins can view all vehicles" - Permite visualizar todos os veículos
     - "Admins can create vehicles" - Permite criar novos veículos
     - "Admins can update vehicles" - Permite atualizar veículos existentes
     - "Admins can delete vehicles" - Permite deletar veículos

  3. Política Pública Mantida
     - "Public can view available vehicles" - Usuários não autenticados podem ver veículos disponíveis

  ## Segurança
  - Apenas usuários autenticados presentes na tabela admin_users com active=true podem gerenciar veículos
  - Usuários públicos podem apenas visualizar veículos com status='disponivel'
  - Todas as operações de escrita requerem autenticação e validação de admin
*/

-- Remove políticas temporárias públicas
DROP POLICY IF EXISTS "Public can insert vehicles (TEMP)" ON vehicles;
DROP POLICY IF EXISTS "Public can update vehicles (TEMP)" ON vehicles;
DROP POLICY IF EXISTS "Public can delete vehicles (TEMP)" ON vehicles;

-- Remove política genérica ALL
DROP POLICY IF EXISTS "Admins can manage vehicles" ON vehicles;

-- Cria políticas específicas para administradores autenticados

-- SELECT: Admins podem visualizar todos os veículos
CREATE POLICY "Admins can view all vehicles"
  ON vehicles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.active = true
    )
  );

-- INSERT: Admins podem criar veículos
CREATE POLICY "Admins can create vehicles"
  ON vehicles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.active = true
    )
  );

-- UPDATE: Admins podem atualizar veículos
CREATE POLICY "Admins can update vehicles"
  ON vehicles
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.active = true
    )
  );

-- DELETE: Admins podem deletar veículos
CREATE POLICY "Admins can delete vehicles"
  ON vehicles
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.user_id = auth.uid()
      AND au.active = true
    )
  );

-- Mantém política pública para visualização de veículos disponíveis
-- (Já existe, apenas garantindo que permanece)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'vehicles' 
    AND policyname = 'Public can view available vehicles'
  ) THEN
    CREATE POLICY "Public can view available vehicles"
      ON vehicles
      FOR SELECT
      TO public
      USING (status = 'disponivel');
  END IF;
END $$;