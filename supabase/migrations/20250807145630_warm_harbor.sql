/*
  # Create listings table

  1. New Tables
    - `listings`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `title` (text)
      - `description` (text)
      - `location` (text)
      - `price_per_night` (decimal)
      - `hourly_pricing` (jsonb)
      - `images` (text array)
      - `amenities` (text array)
      - `property_type` (text)
      - `bedrooms` (integer)
      - `bathrooms` (integer)
      - `max_guests` (integer)
      - `house_rules` (jsonb)
      - `status` (text)
      - `rating` (decimal)
      - `review_count` (integer)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `listings` table
    - Add policies for public read access
    - Add policies for host management

  3. Constraints
    - Status must be valid value
    - Rating must be between 0 and 5
*/

CREATE TABLE IF NOT EXISTS listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  location text NOT NULL,
  price_per_night decimal(10,2) NOT NULL DEFAULT 0,
  hourly_pricing jsonb DEFAULT '{"fourHours": 0, "sixHours": 0, "twelveHours": 0}',
  images text[] DEFAULT '{}',
  amenities text[] DEFAULT '{}',
  property_type text DEFAULT 'apartment',
  bedrooms integer DEFAULT 1,
  bathrooms integer DEFAULT 1,
  max_guests integer DEFAULT 2,
  house_rules jsonb DEFAULT '{}',
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'suspended', 'active', 'inactive')),
  rating decimal(3,2) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  review_count integer DEFAULT 0,
  reviewed_by uuid REFERENCES profiles(id),
  rejection_reason text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

-- Public can read approved/active listings
CREATE POLICY "Public can read active listings"
  ON listings
  FOR SELECT
  TO public
  USING (status IN ('approved', 'active'));

-- Authenticated users can read all listings
CREATE POLICY "Authenticated users can read listings"
  ON listings
  FOR SELECT
  TO authenticated
  USING (true);

-- Users can manage their own listings
CREATE POLICY "Users can manage own listings"
  ON listings
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Admins can manage all listings
CREATE POLICY "Admins can manage all listings"
  ON listings
  FOR ALL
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

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_listings_user_id ON listings(user_id);
CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_location ON listings(location);
CREATE INDEX IF NOT EXISTS idx_listings_price ON listings(price_per_night);

-- Create trigger to update updated_at
CREATE TRIGGER update_listings_updated_at
  BEFORE UPDATE ON listings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();