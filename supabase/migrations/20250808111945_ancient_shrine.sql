/*
  # Create advertising banners table

  1. New Tables
    - `advertising_banners`
      - `id` (uuid, primary key)
      - `title` (text, banner title)
      - `subtitle` (text, banner subtitle)
      - `image_url` (text, banner image URL)
      - `action_text` (text, button text)
      - `action_url` (text, button action URL)
      - `is_active` (boolean, whether banner is shown)
      - `order_index` (integer, display order)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `advertising_banners` table
    - Add policy for public read access to active banners
    - Add policy for admin management of all banners
*/

CREATE TABLE IF NOT EXISTS advertising_banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text NOT NULL,
  image_url text NOT NULL,
  action_text text NOT NULL DEFAULT 'Learn More',
  action_url text NOT NULL DEFAULT '/search',
  is_active boolean DEFAULT true,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE advertising_banners ENABLE ROW LEVEL SECURITY;

-- Public can read active banners
CREATE POLICY "Public can read active banners"
  ON advertising_banners
  FOR SELECT
  TO public
  USING (is_active = true);

-- Admins can manage all banners
CREATE POLICY "Admins can manage all banners"
  ON advertising_banners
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

-- Add trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_advertising_banners_updated_at
  BEFORE UPDATE ON advertising_banners
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert default banners
INSERT INTO advertising_banners (title, subtitle, image_url, action_text, action_url, order_index) VALUES
('Discover Amazing Places', 'Book unique stays around the world', 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800', 'Explore Now', '/search', 1),
('Become a Host', 'Earn money by hosting travelers', 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800', 'Start Hosting', '/become-host', 2),
('Special Offers', 'Save up to 30% on your next booking', 'https://images.pexels.com/photos/1029599/pexels-photo-1029599.jpeg?auto=compress&cs=tinysrgb&w=800', 'View Deals', '/search', 3);