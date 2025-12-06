/*
  # Remove vehicles table and related objects
  
  1. Changes
    - Drop all policies on vehicles table
    - Drop vehicles table completely
    
  2. Security
    - All RLS policies will be removed with the table
*/

-- Drop the vehicles table (this will also drop all policies)
DROP TABLE IF EXISTS vehicles CASCADE;