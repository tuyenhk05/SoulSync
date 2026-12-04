-- ============================================================================
-- SoulSync — Optional Supabase Row Level Security (RLS) Policies
-- Chỉ chạy file này nếu triển khai trên Supabase.
-- Bỏ qua nếu tự host PostgreSQL hoặc dùng Neon DB với NestJS API layer.
-- ============================================================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE mood_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_reflections ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- Người dùng chỉ đọc/sửa hồ sơ của chính mình trực tiếp từ Supabase client
CREATE POLICY "users_self_access" ON users
  FOR ALL
  USING (auth.uid() = auth_provider_id);

-- Nhật ký nội tâm là riêng tư trừ khi được chia sẻ trong Inner Circle qua Backend API
CREATE POLICY "mood_entries_owner_access" ON mood_entries
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = mood_entries.user_id AND u.auth_provider_id = auth.uid()
    )
  );

-- Tổng hợp AI Soul Mirror chỉ chủ tài khoản xem được
CREATE POLICY "ai_reflections_owner_access" ON ai_reflections
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = ai_reflections.user_id AND u.auth_provider_id = auth.uid()
    )
  );
