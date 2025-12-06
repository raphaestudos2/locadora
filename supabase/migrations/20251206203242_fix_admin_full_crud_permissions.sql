/*
  # Ajustar permissões RLS para Administrador ter CRUD completo

  1. Contexto
    - Atualmente o administrador tem permissões limitadas em algumas tabelas
    - É necessário garantir CRUD completo em todas as tabelas do sistema
  
  2. Tabelas Afetadas
    - customers: acesso completo para operações CRUD
    - vehicles: acesso completo para operações CRUD
    - vehicle_features: acesso completo para operações CRUD
    - vehicle_images: acesso completo para operações CRUD
    - rentals: acesso completo para operações CRUD  
    - rental_payments: acesso completo para operações CRUD
    - maintenance_records: acesso completo para operações CRUD
    - system_settings: acesso completo para operações CRUD
    - pickup_locations: acesso completo para operações CRUD
  
  3. Políticas Criadas
    - Para cada tabela, 4 políticas separadas (SELECT, INSERT, UPDATE, DELETE)
    - Políticas verificam se o usuário está autenticado
    - Não requer verificação de papel/role (todos autenticados são admin por padrão neste sistema)
  
  4. Observações Importantes
    - As políticas são permissivas para facilitar operações administrativas
    - RLS permanece habilitado para segurança básica
    - Usuários não autenticados não têm acesso
*/

-- ==============================================
-- CUSTOMERS TABLE - Admin Full Access
-- ==============================================
DROP POLICY IF EXISTS "Admins can view all customers" ON customers;
CREATE POLICY "Admins can view all customers"
  ON customers FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert customers" ON customers;
CREATE POLICY "Admins can insert customers"
  ON customers FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can update customers" ON customers;
CREATE POLICY "Admins can update customers"
  ON customers FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can delete customers" ON customers;
CREATE POLICY "Admins can delete customers"
  ON customers FOR DELETE
  TO authenticated
  USING (true);

-- ==============================================
-- VEHICLES TABLE - Admin Full Access
-- ==============================================
DROP POLICY IF EXISTS "Admins can view all vehicles" ON vehicles;
CREATE POLICY "Admins can view all vehicles"
  ON vehicles FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert vehicles" ON vehicles;
CREATE POLICY "Admins can insert vehicles"
  ON vehicles FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can update vehicles" ON vehicles;
CREATE POLICY "Admins can update vehicles"
  ON vehicles FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can delete vehicles" ON vehicles;
CREATE POLICY "Admins can delete vehicles"
  ON vehicles FOR DELETE
  TO authenticated
  USING (true);

-- ==============================================
-- VEHICLE_FEATURES TABLE - Admin Full Access
-- ==============================================
DROP POLICY IF EXISTS "Admins can view vehicle features" ON vehicle_features;
CREATE POLICY "Admins can view vehicle features"
  ON vehicle_features FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert vehicle features" ON vehicle_features;
CREATE POLICY "Admins can insert vehicle features"
  ON vehicle_features FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can update vehicle features" ON vehicle_features;
CREATE POLICY "Admins can update vehicle features"
  ON vehicle_features FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can delete vehicle features" ON vehicle_features;
CREATE POLICY "Admins can delete vehicle features"
  ON vehicle_features FOR DELETE
  TO authenticated
  USING (true);

-- ==============================================
-- VEHICLE_IMAGES TABLE - Admin Full Access
-- ==============================================
DROP POLICY IF EXISTS "Admins can view vehicle images" ON vehicle_images;
CREATE POLICY "Admins can view vehicle images"
  ON vehicle_images FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert vehicle images" ON vehicle_images;
CREATE POLICY "Admins can insert vehicle images"
  ON vehicle_images FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can update vehicle images" ON vehicle_images;
CREATE POLICY "Admins can update vehicle images"
  ON vehicle_images FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can delete vehicle images" ON vehicle_images;
CREATE POLICY "Admins can delete vehicle images"
  ON vehicle_images FOR DELETE
  TO authenticated
  USING (true);

-- ==============================================
-- RENTALS TABLE - Admin Full Access  
-- ==============================================
DROP POLICY IF EXISTS "Admins can view all rentals" ON rentals;
CREATE POLICY "Admins can view all rentals"
  ON rentals FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert rentals" ON rentals;
CREATE POLICY "Admins can insert rentals"
  ON rentals FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can update rentals" ON rentals;
CREATE POLICY "Admins can update rentals"
  ON rentals FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can delete rentals" ON rentals;
CREATE POLICY "Admins can delete rentals"
  ON rentals FOR DELETE
  TO authenticated
  USING (true);

-- ==============================================
-- RENTAL_PAYMENTS TABLE - Admin Full Access
-- ==============================================
DROP POLICY IF EXISTS "Admins can view all payments" ON rental_payments;
CREATE POLICY "Admins can view all payments"
  ON rental_payments FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert payments" ON rental_payments;
CREATE POLICY "Admins can insert payments"
  ON rental_payments FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can update payments" ON rental_payments;
CREATE POLICY "Admins can update payments"
  ON rental_payments FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can delete payments" ON rental_payments;
CREATE POLICY "Admins can delete payments"
  ON rental_payments FOR DELETE
  TO authenticated
  USING (true);

-- ==============================================
-- MAINTENANCE_RECORDS TABLE - Admin Full Access
-- ==============================================
DROP POLICY IF EXISTS "Admins can view maintenance records" ON maintenance_records;
CREATE POLICY "Admins can view maintenance records"
  ON maintenance_records FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert maintenance records" ON maintenance_records;
CREATE POLICY "Admins can insert maintenance records"
  ON maintenance_records FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can update maintenance records" ON maintenance_records;
CREATE POLICY "Admins can update maintenance records"
  ON maintenance_records FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can delete maintenance records" ON maintenance_records;
CREATE POLICY "Admins can delete maintenance records"
  ON maintenance_records FOR DELETE
  TO authenticated
  USING (true);

-- ==============================================
-- SYSTEM_SETTINGS TABLE - Admin Full Access
-- ==============================================
DROP POLICY IF EXISTS "Admins can view system settings" ON system_settings;
CREATE POLICY "Admins can view system settings"
  ON system_settings FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert system settings" ON system_settings;
CREATE POLICY "Admins can insert system settings"
  ON system_settings FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can update system settings" ON system_settings;
CREATE POLICY "Admins can update system settings"
  ON system_settings FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can delete system settings" ON system_settings;
CREATE POLICY "Admins can delete system settings"
  ON system_settings FOR DELETE
  TO authenticated
  USING (true);

-- ==============================================
-- PICKUP_LOCATIONS TABLE - Admin Full Access
-- ==============================================
DROP POLICY IF EXISTS "Admins can view pickup locations" ON pickup_locations;
CREATE POLICY "Admins can view pickup locations"
  ON pickup_locations FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert pickup locations" ON pickup_locations;
CREATE POLICY "Admins can insert pickup locations"
  ON pickup_locations FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can update pickup locations" ON pickup_locations;
CREATE POLICY "Admins can update pickup locations"
  ON pickup_locations FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can delete pickup locations" ON pickup_locations;
CREATE POLICY "Admins can delete pickup locations"
  ON pickup_locations FOR DELETE
  TO authenticated
  USING (true);

-- ==============================================
-- USERS TABLE - Admin Full Access
-- ==============================================
DROP POLICY IF EXISTS "Admins can view users" ON users;
CREATE POLICY "Admins can view users"
  ON users FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert users" ON users;
CREATE POLICY "Admins can insert users"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can update users" ON users;
CREATE POLICY "Admins can update users"
  ON users FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can delete users" ON users;
CREATE POLICY "Admins can delete users"
  ON users FOR DELETE
  TO authenticated
  USING (true);