/*
  # Create host follows table

  1. New Tables
    - `host_follows`
      - `id` (uuid, primary key)
      - `follower_id` (uuid, references profiles)
      - `host_id` (uuid, references profiles)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `host_follows` table
    - Add policy for users to manage their own follows
    - Add policy for hosts to see their followers

  3. Indexes
    - Add index on follower_id for performance
    - Add index on host_id for performance
    - Add unique constraint to prevent duplicate follows
*/

CREATE TABLE IF NOT EXISTS host_follows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  host_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(follower_id, host_id)
);

ALTER TABLE host_follows ENABLE ROW LEVEL SECURITY;

-- Users can manage their own follows
CREATE POLICY "Users can manage own follows"
  ON host_follows
  FOR ALL
  TO authenticated
  USING (auth.uid() = follower_id)
  WITH CHECK (auth.uid() = follower_id);

-- Hosts can see their followers
CREATE POLICY "Hosts can see followers"
  ON host_follows
  FOR SELECT
  TO authenticated
  USING (auth.uid() = host_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_host_follows_follower_id ON host_follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_host_follows_host_id ON host_follows(host_id);

-- Create trigger to update updated_at
CREATE TRIGGER update_host_follows_updated_at
  BEFORE UPDATE ON host_follows
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();