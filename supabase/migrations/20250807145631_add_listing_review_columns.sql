-- Add missing columns to listings table for admin review functionality
-- Migration: 20250807145631_add_listing_review_columns.sql

-- Add reviewed_by column
ALTER TABLE listings 
ADD COLUMN IF NOT EXISTS reviewed_by uuid REFERENCES profiles(id);

-- Add rejection_reason column
ALTER TABLE listings 
ADD COLUMN IF NOT EXISTS rejection_reason text;

-- Add comment to document the changes
COMMENT ON COLUMN listings.reviewed_by IS 'ID of the admin who reviewed this listing';
COMMENT ON COLUMN listings.rejection_reason IS 'Reason for rejection if listing was rejected'; 