/*
  # Fix user registration database error

  1. Database Functions
    - Create `handle_new_user` trigger function to automatically create profiles
    - Create `update_updated_at_column` function for timestamp updates

  2. Profiles Table Updates
    - Make `name` column nullable to prevent NOT NULL constraint errors
    - Add proper default values for boolean columns

  3. Triggers
    - Add trigger to automatically create profile when user signs up
    - Add trigger to update `updated_at` timestamp

  4. Security
    - Maintain existing RLS policies
    - Ensure proper user data access
*/

-- Create function to handle new user registration
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    name,
    email,
    is_host,
    is_verified,
    kyc_status,
    is_admin,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', ''),
    NEW.email,
    false,
    false,
    'not_started',
    false,
    NOW(),
    NOW()
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to update updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Make name column nullable to prevent constraint errors
ALTER TABLE profiles ALTER COLUMN name DROP NOT NULL;

-- Add trigger for new user registration
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Ensure update trigger exists
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();