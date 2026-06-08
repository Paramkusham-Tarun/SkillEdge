-- ══════════════════════════════════════════════════════════════
--  SkillEdge LMS — Complete Schema Migration
-- ══════════════════════════════════════════════════════════════

-- ── Profiles (extends auth.users) ─────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL DEFAULT '',
  email       TEXT NOT NULL DEFAULT '',
  phone       TEXT DEFAULT '',
  tier        TEXT NOT NULL DEFAULT 'Core' CHECK (tier IN ('Core','Premium','Ultimate')),
  role        TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student','admin')),
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY "delete_own_profile" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

-- Admin full access to profiles
CREATE POLICY "admin_all_profiles" ON profiles FOR ALL
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );


-- ── Videos ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS videos (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  tier        TEXT NOT NULL DEFAULT 'Core' CHECK (tier IN ('Core','Premium','Ultimate')),
  duration    TEXT NOT NULL DEFAULT '0 min',
  video_url   TEXT NOT NULL DEFAULT '',
  playback_id TEXT DEFAULT '',
  provider    TEXT NOT NULL DEFAULT 'cloudflare' CHECK (provider IN ('cloudflare','firebase','url')),
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_by  UUID REFERENCES auth.users(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE videos ENABLE ROW LEVEL SECURITY;

-- Students can read videos for their tier and below
CREATE POLICY "select_videos_by_tier" ON videos FOR SELECT
  TO authenticated USING (
    is_active = TRUE AND (
      -- Admin sees all
      EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
      OR
      -- Student sees videos at or below their tier level
      (tier = 'Core')
      OR
      (tier = 'Premium' AND EXISTS (
        SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.tier IN ('Premium','Ultimate')
      ))
      OR
      (tier = 'Ultimate' AND EXISTS (
        SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.tier = 'Ultimate'
      ))
    )
  );

CREATE POLICY "insert_videos_admin" ON videos FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );

CREATE POLICY "update_videos_admin" ON videos FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );

CREATE POLICY "delete_videos_admin" ON videos FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );


-- ── Sessions (1-user = 1-active-session enforcement) ──────────
CREATE TABLE IF NOT EXISTS sessions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  active_token  TEXT NOT NULL,
  device_info   TEXT DEFAULT '',
  ip_address    TEXT DEFAULT '',
  last_seen     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at    TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '8 hours'),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id)  -- enforces exactly one row per user
);

ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_session" ON sessions FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "insert_own_session" ON sessions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "update_own_session" ON sessions FOR UPDATE
  TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "delete_own_session" ON sessions FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Admin can read/delete all sessions (for force-termination)
CREATE POLICY "admin_select_sessions" ON sessions FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );

CREATE POLICY "admin_delete_sessions" ON sessions FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );


-- ── Leads (contact form submissions) ──────────────────────────
CREATE TABLE IF NOT EXISTS leads (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  phone       TEXT NOT NULL,
  email       TEXT DEFAULT '',
  interest    TEXT DEFAULT 'Just exploring',
  query       TEXT DEFAULT '',
  source      TEXT DEFAULT 'contact_form',
  webhook_sent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Anyone (including anon) can insert a lead
CREATE POLICY "insert_leads_anon" ON leads FOR INSERT
  TO anon, authenticated WITH CHECK (TRUE);

CREATE POLICY "select_leads_admin" ON leads FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );

CREATE POLICY "update_leads_admin" ON leads FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );

CREATE POLICY "delete_leads_admin" ON leads FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );


-- ── Enrollments (payment records) ─────────────────────────────
CREATE TABLE IF NOT EXISTS enrollments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES auth.users(id),
  name            TEXT NOT NULL,
  email           TEXT NOT NULL,
  phone           TEXT DEFAULT '',
  tier            TEXT NOT NULL CHECK (tier IN ('Core','Premium','Ultimate')),
  amount_inr      INTEGER NOT NULL,
  payment_status  TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending','confirmed','failed')),
  payment_ref     TEXT DEFAULT '',
  webhook_sent    BOOLEAN NOT NULL DEFAULT FALSE,
  enrolled_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_enrollments" ON enrollments FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "insert_enrollments_anon" ON enrollments FOR INSERT
  TO anon, authenticated WITH CHECK (TRUE);

CREATE POLICY "update_own_enrollments" ON enrollments FOR UPDATE
  TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "delete_own_enrollments" ON enrollments FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "admin_all_enrollments" ON enrollments FOR ALL
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );


-- ── Webhook Log (audit trail) ──────────────────────────────────
CREATE TABLE IF NOT EXISTS webhook_log (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  webhook_key TEXT NOT NULL,
  payload     JSONB NOT NULL DEFAULT '{}',
  status_code INTEGER,
  success     BOOLEAN NOT NULL DEFAULT FALSE,
  fired_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE webhook_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_all_webhook_log" ON webhook_log FOR ALL
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );


-- ── Seed initial demo videos ───────────────────────────────────
INSERT INTO videos (title, tier, duration, video_url, provider) VALUES
  ('HR Fundamentals – Module 1',   'Core',    '38 min', '', 'url'),
  ('Recruitment & Selection',       'Core',    '52 min', '', 'url'),
  ('Payroll Processing Basics',     'Core',    '41 min', '', 'url'),
  ('Advanced Talent Acquisition',   'Premium', '64 min', '', 'url'),
  ('Resume Building Workshop',      'Premium', '55 min', '', 'url'),
  ('Mock Interview Masterclass',    'Premium', '78 min', '', 'url'),
  ('Labour Law Deep Dive',          'Premium', '90 min', '', 'url'),
  ('1-on-1 Mentorship Framework',   'Ultimate','60 min', '', 'url'),
  ('Placement Drive Preparation',   'Ultimate','88 min', '', 'url'),
  ('LinkedIn & Personal Branding',  'Ultimate','45 min', '', 'url')
ON CONFLICT DO NOTHING;
