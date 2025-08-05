/*
  # Create Storage Buckets for File Uploads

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

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  (
    'profile-pictures',
    'profile-pictures',
    true,
    5242880, -- 5MB limit
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'kyc-documents',
    'kyc-documents',
    false,
    10485760, -- 10MB limit
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  ),
  (
    'listing-pictures',
    'listing-pictures',
    true,
    10485760, -- 10MB limit
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  )
ON CONFLICT (id) DO NOTHING;

-- Profile Pictures Policies
-- Users can upload/update their own profile pictures
CREATE POLICY "Users can upload their own profile pictures"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'profile-pictures' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update their own profile pictures"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'profile-pictures' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own profile pictures"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'profile-pictures' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Everyone can view profile pictures (public bucket)
CREATE POLICY "Anyone can view profile pictures"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'profile-pictures');

-- KYC Documents Policies
-- Users can upload their own KYC documents
CREATE POLICY "Users can upload their own KYC documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'kyc-documents' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update their own KYC documents"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'kyc-documents' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Users can view their own KYC documents, admins can view all
CREATE POLICY "Users can view their own KYC documents, admins can view all"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'kyc-documents' AND
    (
      auth.uid()::text = (storage.foldername(name))[1] OR
      EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() AND is_admin = true
      )
    )
  );

-- Listing Pictures Policies
-- Hosts can upload pictures for their properties
CREATE POLICY "Hosts can upload listing pictures"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'listing-pictures' AND
    auth.uid()::text = (storage.foldername(name))[1] AND
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND is_host = true
    )
  );

CREATE POLICY "Hosts can update their listing pictures"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'listing-pictures' AND
    auth.uid()::text = (storage.foldername(name))[1] AND
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND is_host = true
    )
  );

CREATE POLICY "Hosts can delete their listing pictures"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'listing-pictures' AND
    auth.uid()::text = (storage.foldername(name))[1] AND
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND is_host = true
    )
  );

-- Everyone can view listing pictures (public bucket)
CREATE POLICY "Anyone can view listing pictures"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'listing-pictures');