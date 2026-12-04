-- ============================================================================
-- SoulSync — Initial PostgreSQL + pgvector Schema (Vendor-Agnostic Core)
-- Tương thích 100% với Supabase, Neon DB và PostgreSQL 16 tự host (Docker)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. Bảng Người dùng & Hồ sơ Cá nhân hóa (users)
-- Hỗ trợ cả Supabase Auth (auth_provider_id) lẫn JWT độc lập (password_hash)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_provider_id UUID UNIQUE,
  username VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(80),
  email VARCHAR(120) UNIQUE NOT NULL,
  password_hash TEXT,
  role VARCHAR(20) NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
  avatar_url TEXT,
  aura_color VARCHAR(20) NOT NULL DEFAULT '#6366F1',
  current_mood VARCHAR(50) NOT NULL DEFAULT 'chill',
  ambient_sound VARCHAR(50) NOT NULL DEFAULT 'rain',
  interest_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  personality_vector vector(384),
  geohash VARCHAR(12),
  is_radar_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_banned BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. Bảng Nhật ký Nội tâm (mood_entries - Micro-Journaling text/voice)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS mood_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  voice_url TEXT,
  mood_tag VARCHAR(50) NOT NULL,
  aura_snapshot VARCHAR(20) NOT NULL DEFAULT '#6366F1',
  is_shared_to_circle BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 3. Bảng Kết nối & Cộng hưởng (connections: Inner Circle <= 15 + Soul Match)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  requester_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  addressee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  connection_type VARCHAR(20) NOT NULL CHECK (connection_type IN ('INNER_CIRCLE', 'SOUL_MATCH')),
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED', 'BLOCKED')),
  resonance_score NUMERIC(5,2) CHECK (resonance_score >= 0 AND resonance_score <= 100),
  ai_icebreaker TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_connections_no_self CHECK (requester_id <> addressee_id),
  CONSTRAINT uq_connections_pair UNIQUE (requester_id, addressee_id)
);

-- ----------------------------------------------------------------------------
-- 4. Bảng Tín hiệu Chạm (Silent Pulses) & Tin nhắn 1-1 (messages)
-- Hoàn thiện đầy đủ các cột còn thiếu trong đặc tả gốc
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  connection_id UUID NOT NULL REFERENCES connections(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message_type VARCHAR(20) NOT NULL DEFAULT 'TEXT' CHECK (message_type IN ('TEXT', 'SILENT_PULSE', 'VOICE')),
  content TEXT,
  audio_url TEXT,
  pulse_color VARCHAR(20),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 5. Bảng Tổng hợp Cảm xúc AI cuối tuần (ai_reflections)
-- Cache kết quả Gemini Flash API để bảo vệ quota gói miễn phí ($0/tháng)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ai_reflections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week_start DATE NOT NULL,
  week_end DATE NOT NULL,
  dominant_mood VARCHAR(50) NOT NULL,
  mood_summary TEXT NOT NULL,
  healing_suggestions JSONB NOT NULL DEFAULT '[]'::jsonb,
  model_used VARCHAR(60) NOT NULL DEFAULT 'gemini-2.0-flash',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_ai_reflections_user_week UNIQUE (user_id, week_start)
);

-- ----------------------------------------------------------------------------
-- 6. Bảng Báo cáo & Kiểm duyệt An toàn (reports - Admin Moderation)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reported_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message_id UUID REFERENCES messages(id) ON DELETE SET NULL,
  reason VARCHAR(60) NOT NULL CHECK (reason IN ('HARASSMENT', 'SPAM', 'IMPERSONATION', 'UNSAFE_CONTENT', 'OTHER')),
  details TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'REVIEWING', 'RESOLVED', 'DISMISSED')),
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  resolution_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- ----------------------------------------------------------------------------
-- 7. Trigger nghiệp vụ: Giới hạn tối đa 15 người trong Vòng tròn Thân thiết
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION enforce_inner_circle_limit()
RETURNS TRIGGER AS $$
DECLARE
  req_count INT;
  addr_count INT;
BEGIN
  IF NEW.connection_type = 'INNER_CIRCLE' AND NEW.status = 'ACCEPTED' THEN
    SELECT COUNT(*) INTO req_count
    FROM connections
    WHERE connection_type = 'INNER_CIRCLE'
      AND status = 'ACCEPTED'
      AND id <> NEW.id
      AND (requester_id = NEW.requester_id OR addressee_id = NEW.requester_id);

    IF req_count >= 15 THEN
      RAISE EXCEPTION 'INNER_CIRCLE_LIMIT_EXCEEDED: Requester already has 15 Inner Circle members';
    END IF;

    SELECT COUNT(*) INTO addr_count
    FROM connections
    WHERE connection_type = 'INNER_CIRCLE'
      AND status = 'ACCEPTED'
      AND id <> NEW.id
      AND (requester_id = NEW.addressee_id OR addressee_id = NEW.addressee_id);

    IF addr_count >= 15 THEN
      RAISE EXCEPTION 'INNER_CIRCLE_LIMIT_EXCEEDED: Addressee already has 15 Inner Circle members';
    END IF;
  END IF;

  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_enforce_inner_circle_limit ON connections;
CREATE TRIGGER trg_enforce_inner_circle_limit
BEFORE INSERT OR UPDATE ON connections
FOR EACH ROW
EXECUTE FUNCTION enforce_inner_circle_limit();

-- ----------------------------------------------------------------------------
-- 8. Indexes tối ưu tìm kiếm Vector, Geohash & Realtime Query
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_users_personality_vector
  ON users USING hnsw (personality_vector vector_cosine_ops);

CREATE INDEX IF NOT EXISTS idx_users_geohash_radar
  ON users (LEFT(geohash, 5), is_radar_active)
  WHERE is_radar_active = TRUE AND is_banned = FALSE;

CREATE INDEX IF NOT EXISTS idx_users_current_mood
  ON users (current_mood)
  WHERE is_banned = FALSE;

CREATE INDEX IF NOT EXISTS idx_mood_entries_user_created
  ON mood_entries (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_connections_requester_status
  ON connections (requester_id, status, connection_type);

CREATE INDEX IF NOT EXISTS idx_connections_addressee_status
  ON connections (addressee_id, status, connection_type);

CREATE INDEX IF NOT EXISTS idx_messages_connection_created
  ON messages (connection_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_reports_status_created
  ON reports (status, created_at DESC);
