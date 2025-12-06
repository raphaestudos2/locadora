/*
  # Correção das Políticas RLS de Veículos

  ## Problema Identificado
  - As políticas RLS da tabela `vehicles` exigem que o usuário tenha um registro em `admin_users`
  - Não há usuários vinculados na tabela `admin_users` (user_id = null)
  - Isso impede o cadastro de veículos mesmo para usuários autenticados

  ## Mudanças
  1. Remove a política restritiva existente
  2. Cria nova política que permite:
     - Usuários autenticados podem criar, editar e deletar veículos
     - Público pode visualizar veículos disponíveis
  
  ## Segurança
  - Mantém RLS habilitado
  - Apenas usuários autenticados podem gerenciar veículos
  - Público pode apenas visualizar veículos disponíveis
*/

-- Remove políticas existentes
DROP POLICY IF EXISTS "Authenticated users can manage vehicles" ON vehicles;
DROP POLICY IF EXISTS "Public can view available vehicles" ON vehicles;

-- Política para SELECT: público pode ver veículos disponíveis
CREATE POLICY "Public can view available vehicles"
  ON vehicles
  FOR SELECT
  TO public
  USING (status = 'disponivel');

-- Política para INSERT: usuários autenticados podem criar veículos
CREATE POLICY "Authenticated users can insert vehicles"
  ON vehicles
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Política para UPDATE: usuários autenticados podem atualizar veículos
CREATE POLICY "Authenticated users can update vehicles"
  ON vehicles
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Política para DELETE: usuários autenticados podem deletar veículos
CREATE POLICY "Authenticated users can delete vehicles"
  ON vehicles
  FOR DELETE
  TO authenticated
  USING (true);
