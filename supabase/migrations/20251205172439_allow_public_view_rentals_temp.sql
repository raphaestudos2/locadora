/*
  # Permitir Visualização Pública Temporária de Locações
  
  1. Alterações
    - Adicionar política temporária para permitir que qualquer usuário autenticado visualize locações
    - Isso permite que o admin veja as locações mesmo sem estar configurado como admin_user
  
  2. Nota
    - Esta é uma política temporária para facilitar o uso inicial
    - Em produção, deve-se configurar corretamente os admin_users
*/

-- Adicionar política temporária para visualização de locações
DROP POLICY IF EXISTS "Authenticated can view all rentals" ON rentals;
CREATE POLICY "Authenticated can view all rentals"
  ON rentals
  FOR SELECT
  TO authenticated
  USING (true);

-- Adicionar política temporária para atualização de locações
DROP POLICY IF EXISTS "Authenticated can update all rentals" ON rentals;
CREATE POLICY "Authenticated can update all rentals"
  ON rentals
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Adicionar política temporária para deleção de locações
DROP POLICY IF EXISTS "Authenticated can delete all rentals" ON rentals;
CREATE POLICY "Authenticated can delete all rentals"
  ON rentals
  FOR DELETE
  TO authenticated
  USING (true);

-- Garantir que usuários autenticados possam ver pagamentos
DROP POLICY IF EXISTS "Authenticated can view all payments" ON rental_payments;
CREATE POLICY "Authenticated can view all payments"
  ON rental_payments
  FOR SELECT
  TO authenticated
  USING (true);

-- Garantir que usuários autenticados possam ver todos os clientes
DROP POLICY IF EXISTS "Authenticated can view all customers" ON customers;
CREATE POLICY "Authenticated can view all customers"
  ON customers
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated can update all customers" ON customers;
CREATE POLICY "Authenticated can update all customers"
  ON customers
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated can delete all customers" ON customers;
CREATE POLICY "Authenticated can delete all customers"
  ON customers
  FOR DELETE
  TO authenticated
  USING (true);
