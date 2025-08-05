/*
  # Create Storage Buckets for Images

  1. Storage Buckets
    - `profile-pictures` - User profile images (public)
    - `kyc-documents` - Identity verification documents (private)
    - `listing-pictures` - Property listing images (public)

  2. Security Policies
    - Profile pictures: Users can upload/update their own, everyone can view
    - KYC documents: Users can upload their own, only admins can view
    - Listing pictures: Hosts can upload for their properties, everyone can view

  3. File Restrictions
    - Image formats only (JPEG, PNG, WebP)
    - Size limits for each bucket type
    - Proper access controls
*/

-- Enable storage extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "storage" SCHEMA "extensions";

-- Create profile pictures bucket (public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'profile-pictures',
  'profile-pictures', 
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
) ON CONFLICT (id) DO NOTHING;

-- Create KYC documents bucket (private)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'kyc-documents',
  'kyc-documents',
  false,
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
) ON CONFLICT (id) DO NOTHING;

-- Create listing pictures bucket (public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'listing-pictures',
  'listing-pictures',
  true,
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
) ON CONFLICT (id) DO NOTHING;

-- Profile Pictures Policies
-- Allow authenticated users to upload their own profile pictures
CREATE POLICY "Users can upload their own profile pictures"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'profile-pictures' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow authenticated users to update their own profile pictures
CREATE POLICY "Users can update their own profile pictures"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'profile-pictures' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow authenticated users to delete their own profile pictures
CREATE POLICY "Users can delete their own profile pictures"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'profile-pictures' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow everyone to view profile pictures (public bucket)
CREATE POLICY "Anyone can view profile pictures"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'profile-pictures');

-- KYC Documents Policies
-- Allow authenticated users to upload their own KYC documents
CREATE POLICY "Users can upload their own KYC documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'kyc-documents' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow users to view their own KYC documents
CREATE POLICY "Users can view their own KYC documents"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'kyc-documents' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow admins to view all KYC documents
CREATE POLICY "Admins can view all KYC documents"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'kyc-documents' AND
    (auth.jwt() ->> 'user_metadata' ->> 'is_admin')::boolean = true
  );

-- Allow users to update their own KYC documents
CREATE POLICY "Users can update their own KYC documents"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'kyc-documents' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Listing Pictures Policies
-- Allow authenticated users to upload listing pictures
CREATE POLICY "Hosts can upload listing pictures"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'listing-pictures' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow hosts to update their own listing pictures
CREATE POLICY "Hosts can update their own listing pictures"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'listing-pictures' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow hosts to delete their own listing pictures
CREATE POLICY "Hosts can delete their own listing pictures"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'listing-pictures' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow everyone to view listing pictures (public bucket)
CREATE POLICY "Anyone can view listing pictures"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'listing-pictures');