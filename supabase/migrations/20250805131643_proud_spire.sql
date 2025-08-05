/*
  # Fix RLS infinite recursion in profiles table

  1. Security Policy Updates
    - Drop existing problematic policies that cause infinite recursion
    - Create simple, non-recursive policies for profiles table
    - Ensure policies use auth.uid() directly without table references

  2. Policy Structure
    - Users can read their own profile: auth.uid() = id
    - Users can update their own profile: auth.uid() = id
    - No recursive policy references to avoid infinite loops
*/

-- Drop existing policies that may cause recursion
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;

-- Create simple, non-recursive policies
CREATE POLICY "Users can read own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create admin policy without recursion
CREATE POLICY "Admins can read all profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE auth.users.id = auth.uid() 
      AND auth.users.raw_user_meta_data->>'is_admin' = 'true'
    )
  );