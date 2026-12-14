-- ============================================================================
-- SoulSync — Migration 003: Human Frequency & Resonance Engine v2.0
-- Tuân thủ docs/FREQUENCY_CALCULATION_SPEC.md (µMCTQ + Homophily + Synchrony)
-- 100% PostgreSQL chuẩn (tương thích Docker local, Supabase, Neon)
-- ============================================================================

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS chronotype_profile JSONB,
  ADD COLUMN IF NOT EXISTS msf_sc NUMERIC(4,2) CHECK (msf_sc >= 0 AND msf_sc < 24),
  ADD COLUMN IF NOT EXISTS social_jetlag NUMERIC(4,2) CHECK (social_jetlag >= 0 AND social_jetlag <= 12),
  ADD COLUMN IF NOT EXISTS chronotype_group VARCHAR(20)
    CHECK (chronotype_group IN ('EARLY_BIRD', 'INTERMEDIATE', 'NIGHT_OWL', 'SHIFT_LATE')),
  ADD COLUMN IF NOT EXISTS chronotype_confidence VARCHAR(10) NOT NULL DEFAULT 'NONE'
    CHECK (chronotype_confidence IN ('NONE', 'LOW', 'HIGH')),
  ADD COLUMN IF NOT EXISTS personality_traits JSONB NOT NULL DEFAULT
    '{"conscientiousness":0.5,"extraversion":0.5,"openness":0.5,"agreeableness":0.5,"emotionalStability":0.5}'::jsonb,
  ADD COLUMN IF NOT EXISTS embedding_source_hash VARCHAR(64),
  ADD COLUMN IF NOT EXISTS embedding_updated_at TIMESTAMPTZ;

ALTER TABLE connections
  ADD COLUMN IF NOT EXISTS resonance_breakdown JSONB;

-- Index hỗ trợ lọc nhịp sinh học & kiểm tra độ tươi của embedding
CREATE INDEX IF NOT EXISTS idx_users_msf_sc_radar
  ON users (msf_sc)
  WHERE is_radar_active = TRUE AND is_banned = FALSE;
