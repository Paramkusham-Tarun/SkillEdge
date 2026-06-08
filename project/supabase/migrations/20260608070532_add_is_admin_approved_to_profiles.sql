-- Add admin approval flag to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_admin_approved boolean NOT NULL DEFAULT false;

-- Admin can approve users; users can read their own approval status
CREATE POLICY "select_own_approval" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

-- Only admin can update approval status
CREATE POLICY "update_approval_admin" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() IN (
    SELECT id FROM profiles WHERE role = 'admin'
  )) WITH CHECK (auth.uid() IN (
    SELECT id FROM profiles WHERE role = 'admin'
  ));
