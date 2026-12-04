# AGENTS.md — SoulSync Project Rules for AI Agents

> Chuẩn mở [agents.md](https://agents.md/) áp dụng thống nhất cho Antigravity, Cursor, Claude Code, Codex và GitHub Copilot.

## 1. Tổng quan Dự án
**SoulSync** là nền tảng mạng xã hội phản chiếu nội tâm và kết nối cộng hưởng tần số thời gian thực, tối ưu chi phí vận hành MVP ở mức **$0/tháng**.

- **4 phân hệ cốt lõi:**
  1. **Soul Sanctuary**: Bản đồ năng lượng (màu hào quang, âm thanh nền, tâm trạng), nhật ký vi mô (text/voice), thẻ bản sắc động.
  2. **Frequency Resonance**: Vùng hào quang thời gian thực qua Socket.io + gửi Tín hiệu chạm (**Silent Pulse**) không cần lời nói.
  3. **Inner Circle & Vibe Radar**: Nhóm bạn thân (tối đa **15 người**) + Radar ẩn danh bán kính **1–10km**, độ tương đồng sở thích **> 75%** (Geohash 9 ô lân cận + `pgvector` Cosine Similarity), chỉ mở khóa hồ sơ & chat 1-1 khi cả hai đồng ý.
  4. **AI Soul Mirror**: Gemini Flash + Embedding (`384` chiều) tổng hợp Mood Pattern cuối tuần, gợi ý hoạt động chữa lành và câu mở lời (**Ice-breaker**).

## 2. Cấu trúc Monorepo
```text
SoulSync/
├── AGENTS.md                   # Quy tắc toàn cục (file này)
├── .agent/
│   ├── rules/                  # Quy tắc .mdc theo globs từng phân hệ
│   └── skills/                 # 8 kỹ năng cốt lõi (SKILL.md)
├── apps/
│   ├── web/                    # Next.js App Router PWA (Mobile-first, Tailwind CSS)
│   └── api/                    # NestJS + Socket.io + PostgreSQL/pgvector + Redis + Gemini
├── packages/
│   └── shared/                 # TypeScript types, constants, Geohash 9-cell, Cosine similarity
├── database/
│   └── migrations/             # SQL schema PostgreSQL + pgvector + RLS tùy chọn
└── docs/                       # Tài liệu đặc tả .docx và sơ đồ PNG
```

## 3. Tech Stack & Ràng buộc Gói Miễn Phí ($0/tháng)
- **Frontend:** Next.js 15 (App Router, PWA Mobile-first), React 19, TypeScript strict, Tailwind CSS.
- **Backend:** NestJS 11, Socket.io (`/resonance`), `pg` (PostgreSQL chuẩn — không khóa cứng vào Supabase SDK để dễ tự host về sau).
- **Database:** PostgreSQL 16 + `pgvector` (`vector(384)`, HNSW cosine index). Hỗ trợ Supabase / Neon / Docker local.
- **Cache/Realtime State:** Upstash Redis (giới hạn **10.000 req/ngày** → luôn đặt TTL, tránh polling/heartbeat liên tục).
- **AI:** Google Gemini API (`gemini-2.0-flash` + `text-embedding-004` ép `outputDimensionality: 384`). Luôn cache tổng kết tuần vào bảng `ai_reflections`.
- **Media:** Cloudflare R2 (10GB, $0 egress) qua presigned URL.
- **Runtime:** Render / Koyeb Free Tier (512MB RAM, có cold-start → giữ NestJS gọn nhẹ, client phải tự reconnect Socket.io).

## 4. Lệnh Chạy & Kiểm Thử (Commands)
```bash
# Cài đặt toàn bộ workspace
pnpm install

# Build shared package trước khi build apps
pnpm --filter @soulsync/shared build

# Chạy phát triển song song (Web :3000, API :4000)
pnpm dev

# Kiểm tra kiểu TypeScript & build toàn bộ dự án
pnpm typecheck
pnpm build

# Chạy unit test
pnpm test

# Chạy PostgreSQL (pgvector) + Redis cục bộ bằng Docker
docker compose up -d
```

## 5. Vùng Cấm & Quy Tắc Bảo Mật (Guardrails)
1. **KHÔNG BAO GIỜ** đọc, chỉnh sửa, hoặc commit file `.env` / secret key thực tế (chỉ cập nhật `.env.example`).
2. **KHÔNG BAO GIỜ** chạy lệnh phá hủy dữ liệu (`DROP DATABASE`, `TRUNCATE`, `git push --force`) nếu không có xác nhận rõ ràng của người dùng.
3. **BẢO VỆ QUYỀN RIÊNG TƯ VỊ TRÍ:** Tuyệt đối không trả tọa độ GPS (`lat`, `lng`) hay `geohash` chi tiết (12 ký tự) của người dùng khác về client. Mọi phép lọc bán kính thực hiện hoàn toàn ở Backend.
4. **CHỐNG VENDOR LOCK-IN:** Truy cập dữ liệu qua SQL chuẩn PostgreSQL (`pg`) trong `apps/api`; tách riêng Supabase RLS vào `database/migrations/002_rls_supabase_optional.sql`.
5. **GIỚI HẠN NGHIỆP VỤ:** Bắt buộc kiểm tra giới hạn tối đa **15 thành viên** cho `INNER_CIRCLE` ở cả tầng Service và Database trigger.
6. **TRỢ NĂNG (WCAG 2.1 AA):** Mọi nút bấm trên web đạt tối thiểu `44x44px`, độ tương phản chữ ≥ 4.5:1 (≥ 3:1 chữ lớn), hỗ trợ `prefers-reduced-motion` cho hiệu ứng hào quang, và không truyền tải trạng thái chỉ bằng màu sắc.

## 6. Định tuyến Skills (`.agent/skills/`)
- Khởi tạo tính năng mới / phân tích yêu cầu → `brainstorming`, `writing-plans`
- Viết logic lõi / thuật toán Matching / API → `test-driven-development`
- Gỡ lỗi build, socket, DB, AI → `systematic-debugging`
- Phát triển UI Next.js PWA → `nextjs-pwa-mobile-first`, `visual-qa-accessibility`
- Phát triển Backend NestJS & Socket.io → `nestjs-socketio-realtime`
- Thiết kế SQL / pgvector / Geohash / Supabase → `postgres-pgvector-supabase`

## 7. Quy ước Git & Commit
- Dùng Conventional Commits: `feat(scope): ...`, `fix(scope): ...`, `docs(scope): ...`, `test(scope): ...`, `chore(scope): ...`.
- Luôn chạy `pnpm typecheck` và `pnpm test` trước khi commit.
