/*
  # Permitir Gestão Pública de Veículos (TEMPORÁRIO)

  ## Aviso de Segurança
  ⚠️ Esta é uma configuração TEMPORÁRIA apenas para testes!
  Esta migração permite que qualquer pessoa (mesmo sem login) possa criar, editar e deletar veículos.
  
  ## Problema Resolvido
  - Permite cadastrar veículos sem necessidade de autenticação
  - Útil para configuração inicial e testes
  
  ## Próximos Passos
  1. Criar um usuário administrativo no Supabase Dashboard
  2. Fazer login no sistema com esse usuário
  3. Reverter esta migração aplicando políticas de segurança adequadas
  
  ## Como Reverter
  Execute a migração: revert_public_vehicle_access.sql
*/

-- Remove políticas existentes
DROP POLICY IF EXISTS "Authenticated users can insert vehicles" ON vehicles;
DROP POLICY IF EXISTS "Authenticated users can update vehicles" ON vehicles;
DROP POLICY IF EXISTS "Authenticated users can delete vehicles" ON vehicles;

-- Cria políticas públicas TEMPORÁRIAS (INSEGURO - apenas para testes!)
CREATE POLICY "Public can insert vehicles (TEMP)"
  ON vehicles
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public can update vehicles (TEMP)"
  ON vehicles
  FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Public can delete vehicles (TEMP)"
  ON vehicles
  FOR DELETE
  TO public
  USING (true);

-- Comentário de aviso
COMMENT ON POLICY "Public can insert vehicles (TEMP)" ON vehicles IS 
  'TEMPORÁRIO: Permite inserção pública. Remover em produção!';
COMMENT ON POLICY "Public can update vehicles (TEMP)" ON vehicles IS 
  'TEMPORÁRIO: Permite atualização pública. Remover em produção!';
COMMENT ON POLICY "Public can delete vehicles (TEMP)" ON vehicles IS 
  'TEMPORÁRIO: Permite deleção pública. Remover em produção!';
