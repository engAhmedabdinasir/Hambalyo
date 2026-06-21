-- =============================================================
-- Hambalyo 💍 – Digital Wedding Message Wall
-- Supabase / PostgreSQL Schema
-- =============================================================

-- ─────────────────────────────────────────────────────────────
-- 1. ENABLE EXTENSIONS
-- ─────────────────────────────────────────────────────────────
-- pgcrypto gives us gen_random_uuid() for UUID primary keys
CREATE EXTENSION IF NOT EXISTS pgcrypto;


-- ─────────────────────────────────────────────────────────────
-- 2. MESSAGES TABLE
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.messages (
  -- Primary key: UUID auto-generated
  id            UUID          PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Guest who submitted the message
  guest_name    TEXT          NOT NULL CHECK (char_length(trim(guest_name))  > 0),

  -- Relationship of the guest to the couple
  -- Allowed values mirror the front-end dropdown options
  relationship  TEXT          NOT NULL CHECK (
                  relationship IN ('waalid', 'walaal', 'saaxiib', 'xiriir', 'macallin', 'jaar')
                ),

  -- The blessing / message body
  message_text  TEXT          NOT NULL CHECK (char_length(trim(message_text)) > 0),

  -- Admin moderation flag: false = hidden, true = shown on the wall
  is_visible    BOOLEAN       NOT NULL DEFAULT true,

  -- Timestamp of submission (UTC)
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- Index for the most common query (newest-first)
CREATE INDEX IF NOT EXISTS messages_created_at_idx
  ON public.messages (created_at DESC);

-- Index for admin moderation filter
CREATE INDEX IF NOT EXISTS messages_is_visible_idx
  ON public.messages (is_visible);


-- ─────────────────────────────────────────────────────────────
-- 3. ROW-LEVEL SECURITY (RLS)
-- ─────────────────────────────────────────────────────────────
-- Enable RLS so that anonymous users can only see visible messages
-- and cannot read hidden or deleted ones.
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Public (anon) can SELECT only visible messages
CREATE POLICY "Public can view visible messages"
  ON public.messages
  FOR SELECT
  USING (is_visible = true);

-- Public (anon) can INSERT new messages (guest submissions)
CREATE POLICY "Public can submit messages"
  ON public.messages
  FOR INSERT
  WITH CHECK (true);

-- ─────────────────────────────────────────────────────────────
-- NOTE: UPDATE and DELETE are restricted to authenticated users
-- (admin). No policy is created here for anonymous UPDATE/DELETE,
-- which means those operations are blocked for anon by default.
--
-- If you want the Admin Panel to work via the anon key too (not
-- recommended), uncomment the policies below.  The safer approach
-- is to use Supabase service-role key server-side for admin ops.
-- ─────────────────────────────────────────────────────────────

-- [OPTIONAL] Authenticated admin can update any message
-- CREATE POLICY "Admin can update messages"
--   ON public.messages
--   FOR UPDATE
--   TO authenticated
--   USING (true)
--   WITH CHECK (true);

-- [OPTIONAL] Authenticated admin can delete any message
-- CREATE POLICY "Admin can delete messages"
--   ON public.messages
--   FOR DELETE
--   TO authenticated
--   USING (true);


-- ─────────────────────────────────────────────────────────────
-- 4. REALTIME
-- ─────────────────────────────────────────────────────────────
-- Allow Supabase Realtime to broadcast changes on this table
-- (required for the live INSERT/UPDATE/DELETE subscriptions
--  used in App.tsx).
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;


-- ─────────────────────────────────────────────────────────────
-- 5. SEED DATA (optional – remove before production)
-- ─────────────────────────────────────────────────────────────
INSERT INTO public.messages (guest_name, relationship, message_text) VALUES
  ('Caasha Maxamed',   'waalid',   'Barakallahu lakuma wa baraka alaykuma wa jamaa baynakuma fi khayr. Guurkiinna guur khayr, guuloow ka yeel!'),
  ('Cabdi Rashid',     'walaal',   'Mabruk mabruk! Ilaahay idinka raaligeeyo oo idinka siiyo farxad iyo nabad weligiin. Waxaan idin jecelahay!'),
  ('Nuurto Axmed',     'saaxiib',  'Guurkiinnu ha ahaado mid la eg guurkii Janada. Xaalad kasta oo noloshu keento isku xidid oo is qabsada. Mabruk!'),
  ('Maxamed Yuusuf',   'xiriir',   'Hambalyo qoys yaryar! Ilaahay khayr iyo farxad badan idinku siiyo. Waa maanta maalinta ugu qiimaha badan ee noloshaada.'),
  ('Halimo Cali',      'jaar',     'Mabruk oo mabruk kale. Barakallahu lakuma fi dunya wal aakhira. Farxad iyo nabad weligiin.');
