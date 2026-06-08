-- E-Learning Platform: User Plans & Payments ledger
CREATE TABLE IF NOT EXISTS user_plans (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firebase_uid    TEXT NOT NULL UNIQUE,
  user_email      TEXT NOT NULL,
  user_name       TEXT NOT NULL DEFAULT '',
  purchased_plan  TEXT NOT NULL CHECK (purchased_plan IN ('Basic','Pro','Premium')),
  amount_paid     INTEGER NOT NULL,
  payment_status  TEXT NOT NULL DEFAULT 'Success',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE user_plans ENABLE ROW LEVEL SECURITY;

-- Public insert so the browser can write without service-role key
CREATE POLICY "insert_user_plan" ON user_plans FOR INSERT
  TO anon, authenticated WITH CHECK (TRUE);

-- Anyone can read — client filters by firebase_uid
CREATE POLICY "select_user_plan" ON user_plans FOR SELECT
  TO anon, authenticated USING (TRUE);
