/*
  # Fix users table permission error

  1. Security
    - Remove admin policy that references auth.users table
    - Create simple policies that only use auth.uid()
    - Enable RLS on profiles table
    - Grant proper permissions to authenticated users

  2. Changes
    - Drop problematic admin policy
    - Create basic user access policies
    - Ensure no table cross-references in policies
*/

-- Drop all existing policies to start fresh
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;

-- Ensure RLS is enabled
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create simple policies that don't reference other tables
CREATE POLICY "Enable read access for users based on user_id"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Enable update access for users based on user_id"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Enable insert access for users based on user_id"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);