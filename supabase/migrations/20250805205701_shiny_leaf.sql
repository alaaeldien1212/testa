/*
  # Create KYC verifications table

  1. New Tables
    - `kyc_verifications`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `status` (text, enum: pending/approved/rejected)
      - `id_type` (text, enum: passport/drivers_license/national_id)
      - `first_name` (text)
      - `last_name` (text)
      - `phone_number` (text)
      - `address` (text)
      - `city` (text)
      - `country` (text)
      - `postal_code` (text)
      - `date_of_birth` (date, optional)
      - `id_front_url` (text)
      - `id_back_url` (text, optional)
      - `selfie_url` (text)
      - `submitted_at` (timestamp)
      - `reviewed_at` (timestamp, optional)
      - `reviewed_by` (uuid, optional)
      - `rejection_reason` (text, optional)
      - `notes` (text, optional)

  2. Security
    - Enable RLS on `kyc_verifications` table
    - Add policy for users to insert their own verification
    - Add policy for users to read their own verification
    - Add policy for admins to read all verifications
    - Add policy for admins to update verifications

  3. Functions
    - Add trigger to update user's kyc_status when verification is approved/rejected
*/

-- Create KYC verifications table
CREATE TABLE IF NOT EXISTS kyc_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  id_type text NOT NULL CHECK (id_type IN ('passport', 'drivers_license', 'national_id')),
  first_name text NOT NULL,
  last_name text NOT NULL,
  phone_number text NOT NULL,
  address text NOT NULL,
  city text NOT NULL,
  country text NOT NULL,
  postal_code text NOT NULL,
  date_of_birth date,
  id_front_url text NOT NULL,
  id_back_url text,
  selfie_url text NOT NULL,
  submitted_at timestamptz DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES profiles(id),
  rejection_reason text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE kyc_verifications ENABLE ROW LEVEL SECURITY;

-- Users can insert their own verification
CREATE POLICY "Users can insert own KYC verification"
  ON kyc_verifications
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can read their own verification
CREATE POLICY "Users can read own KYC verification"
  ON kyc_verifications
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Admins can read all verifications
CREATE POLICY "Admins can read all KYC verifications"
  ON kyc_verifications
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.is_admin = true
    )
  );

-- Admins can update verifications
CREATE POLICY "Admins can update KYC verifications"
  ON kyc_verifications
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.is_admin = true
    )
  );

-- Function to update user's KYC status when verification is approved/rejected
CREATE OR REPLACE FUNCTION update_user_kyc_status()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the user's kyc_status in profiles table
  UPDATE profiles 
  SET 
    kyc_status = NEW.status,
    updated_at = now()
  WHERE id = NEW.user_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update user's KYC status
CREATE TRIGGER update_user_kyc_status_trigger
  AFTER UPDATE OF status ON kyc_verifications
  FOR EACH ROW
  EXECUTE FUNCTION update_user_kyc_status();

-- Add index for better performance
CREATE INDEX IF NOT EXISTS idx_kyc_verifications_user_id ON kyc_verifications(user_id);
CREATE INDEX IF NOT EXISTS idx_kyc_verifications_status ON kyc_verifications(status);
CREATE INDEX IF NOT EXISTS idx_kyc_verifications_submitted_at ON kyc_verifications(submitted_at);