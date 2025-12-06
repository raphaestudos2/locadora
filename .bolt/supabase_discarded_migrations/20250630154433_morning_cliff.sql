/*
  # Create Test Admin Users

  This migration creates test admin users for development and testing.
  
  1. Creates test users in auth.users table
  2. Links them to admin_users table
  3. Provides ready-to-use test accounts

  Note: This is for development/testing only. Remove in production.
*/

-- Insert test admin user
INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  role
) VALUES (
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000',
  'admin@locadoradestino.com',
  crypt('123456', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider": "email", "providers": ["email"]}',
  '{}',
  false,
  'authenticated'
) ON CONFLICT (email) DO NOTHING;

-- Insert test seller user
INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  role
) VALUES (
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000',
  'vendedor@locadoradestino.com',
  crypt('123456', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider": "email", "providers": ["email"]}',
  '{}',
  false,
  'authenticated'
) ON CONFLICT (email) DO NOTHING;

-- Link admin user to admin_users table
INSERT INTO admin_users (user_id, name, role)
SELECT 
  id,
  'Administrador Sistema',
  'admin'
FROM auth.users 
WHERE email = 'admin@locadoradestino.com'
ON CONFLICT (user_id) DO NOTHING;

-- Link seller user to admin_users table
INSERT INTO admin_users (user_id, name, role)
SELECT 
  id,
  'Vendedor Teste',
  'seller'
FROM auth.users 
WHERE email = 'vendedor@locadoradestino.com'
ON CONFLICT (user_id) DO NOTHING;