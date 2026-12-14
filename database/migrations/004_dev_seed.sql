-- ============================================================================
-- SoulSync — Local Docker Dev Seed (CHỈ dùng cho môi trường dev/test cục bộ)
-- Idempotent: có thể chạy lại an toàn nhờ ON CONFLICT DO NOTHING
-- ============================================================================

INSERT INTO users (
  id, username, display_name, email, role, aura_color, current_mood, ambient_sound,
  interest_tags, geohash, is_radar_active, msf_sc, social_jetlag, chronotype_group,
  chronotype_confidence, personality_traits
) VALUES
  (
    '11111111-1111-4111-8111-111111111111', 'minh_an', 'Minh An', 'minhan@soulsync.app', 'USER',
    '#6366F1', 'deadline', 'rain',
    '["lofi","coffee","indie-film","late-night-coding","journaling"]'::jsonb,
    'w3gv47b', TRUE, 4.79, 1.20, 'NIGHT_OWL', 'HIGH',
    '{"conscientiousness":0.75,"extraversion":0.40,"openness":0.80,"agreeableness":0.75,"emotionalStability":0.65}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222222', 'ha_lan', 'Hà Lan', 'halan@soulsync.app', 'USER',
    '#F59E0B', 'deadline', 'lofi',
    '["lofi","coffee","indie-film","late-night-coding","sketching"]'::jsonb,
    'w3gv47d', TRUE, 5.10, 1.00, 'NIGHT_OWL', 'HIGH',
    '{"conscientiousness":0.72,"extraversion":0.45,"openness":0.78,"agreeableness":0.70,"emotionalStability":0.68}'::jsonb
  ),
  (
    '33333333-3333-4333-8333-333333333333', 'anh_khoa', 'Anh Khoa', 'anhkhoa@soulsync.app', 'USER',
    '#34D399', 'focused', 'acoustic',
    '["lofi","coffee","journaling","indie-film","late-night-coding"]'::jsonb,
    'w3gv46z', TRUE, 4.40, 0.80, 'INTERMEDIATE', 'HIGH',
    '{"conscientiousness":0.80,"extraversion":0.35,"openness":0.72,"agreeableness":0.78,"emotionalStability":0.72}'::jsonb
  ),
  (
    '44444444-4444-4444-8444-444444444444', 'thao_vy', 'Thảo Vy', 'thaovy@soulsync.app', 'USER',
    '#A855F7', 'deadline', 'rain',
    '["acoustic","reading","tea","journaling"]'::jsonb,
    'w3gv47d', TRUE, 4.65, 0.95, 'NIGHT_OWL', 'HIGH',
    '{"conscientiousness":0.70,"extraversion":0.50,"openness":0.82,"agreeableness":0.80,"emotionalStability":0.70}'::jsonb
  ),
  (
    '99999999-9999-4999-8999-999999999999', 'soulsync_admin', 'Quản trị viên', 'admin@soulsync.app', 'ADMIN',
    '#38BDF8', 'focused', 'silent',
    '["safety","community"]'::jsonb,
    'w3gv47b', FALSE, 3.50, 0.50, 'INTERMEDIATE', 'HIGH',
    '{"conscientiousness":0.85,"extraversion":0.50,"openness":0.60,"agreeableness":0.75,"emotionalStability":0.85}'::jsonb
  )
ON CONFLICT (username) DO NOTHING;

INSERT INTO mood_entries (id, user_id, content, mood_tag, aura_snapshot, is_shared_to_circle)
VALUES
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
    '11111111-1111-4111-8111-111111111111',
    'Trời mưa đêm, mở chút Lo-fi chạy nốt sprint cho đồ án. Thấy lòng nhẹ hơn nhiều.',
    'deadline', '#F59E0B', TRUE
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
    '11111111-1111-4111-8111-111111111111',
    'Uống tách trà ấm và tạm rời mạng xã hội ồn ào một buổi tối.',
    'healing', '#34D399', FALSE
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO connections (id, requester_id, addressee_id, connection_type, status, resonance_score)
VALUES
  (
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
    '11111111-1111-4111-8111-111111111111',
    '44444444-4444-4444-8444-444444444444',
    'INNER_CIRCLE', 'ACCEPTED', 88.50
  )
ON CONFLICT (id) DO NOTHING;
