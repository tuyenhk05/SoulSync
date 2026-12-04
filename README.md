# SoulSync

**Nền tảng Mạng xã hội Phản chiếu Nội tâm & Kết nối Cộng hưởng Tần số Thời gian thực**  
Mô hình: **MVP Tối ưu Chi phí ($0/tháng)** · Kiến trúc: **Next.js 15 PWA + NestJS 11 + Socket.io + PostgreSQL/pgvector + Upstash Redis + Google Gemini API + Cloudflare R2**

---

## 1. Bốn trụ cột tính năng
1. **Không Gian Nội Tâm (`/` — Soul Sanctuary):** Tùy chỉnh Bản đồ Năng lượng (tâm trạng, màu hào quang, âm thanh nền Lo-fi/mưa/acoustic), nhật ký vi mô (text/voice) và Thẻ bản sắc động.
2. **Cộng Hưởng Tần Số (`/resonance` — Frequency Resonance):** Đồng bộ hào quang thời gian thực qua Socket.io (`/resonance`) và gửi Tín hiệu chạm (**Silent Pulse**) không cần lời nói.
3. **Vòng Tròn Thân Thiết & Radar Đồng Điệu (`/radar` — Inner Circle & Vibe Radar):** Nhóm bạn thân giới hạn tối đa **15 thành viên** + Radar ẩn danh bán kính **1–10km**, so khớp vector 384 chiều (**Cosine Similarity > 75%**) kết hợp **9 ô Geohash lân cận**; chỉ mở khóa hồ sơ & chat khi cả 2 đồng ý.
4. **AI Soul Mirror (`/mirror`):** Tổng hợp cảm xúc cuối tuần (Mood Pattern), gợi ý hoạt động chữa lành và sinh câu mở lời (**Ice-breaker**) bằng Google Gemini Flash API.

---

## 2. Cấu trúc Monorepo & Hệ sinh thái AI Agent
```text
SoulSync/
├── AGENTS.md                        # Chuẩn mở quy tắc toàn cục cho mọi AI Agent
├── .agent/
│   ├── CATALOG.md                   # Danh mục Rules & 8 Skills cốt lõi
│   ├── rules/                       # Quy tắc .mdc theo globs từng phân hệ
│   │   ├── 00-global-soulsync.mdc
│   │   ├── 01-nextjs-pwa.mdc
│   │   ├── 02-nestjs-realtime.mdc
│   │   └── 03-postgres-pgvector.mdc
│   └── skills/                      # 8 Skills thực chiến (SKILL.md)
│       ├── brainstorming/
│       ├── writing-plans/
│       ├── test-driven-development/
│       ├── systematic-debugging/
│       ├── nextjs-pwa-mobile-first/
│       ├── nestjs-socketio-realtime/
│       ├── postgres-pgvector-supabase/
│       └── visual-qa-accessibility/
├── apps/
│   ├── web/                         # Next.js 15 App Router PWA (Mobile-first, WCAG 2.1 AA)
│   └── api/                         # NestJS 11 + Socket.io + PostgreSQL/pgvector + Redis + Gemini
├── packages/
│   └── shared/                      # TypeScript types, constants, Geohash 9-cell, Cosine Similarity
├── database/
│   └── migrations/
│       ├── 001_initial_schema.sql           # Core PostgreSQL + pgvector (chống vendor lock-in)
│       └── 002_rls_supabase_optional.sql    # RLS tùy chọn nếu triển khai trên Supabase
└── docs/
    ├── SoulSync_Tai_Lieu_Dac_Ta_Chi_Tiet.docx   # Tài liệu đặc tả đầy đủ 8 chương + 10 sơ đồ
    └── diagrams/                                 # 10 sơ đồ độ phân giải cao (UML, BPMN, ERD)
```

---

## 3. Tài liệu Đặc tả & Sơ đồ Hệ thống
- **Tài liệu Word hoàn chỉnh (8 Chương):** [docs/SoulSync_Tai_Lieu_Dac_Ta_Chi_Tiet.docx](docs/SoulSync_Tai_Lieu_Dac_Ta_Chi_Tiet.docx)
- **Tài liệu tổng quan gốc (PDF):** [SoulSync - Tài Liệu Tổng Quan Dự Án.pdf](SoulSync%20-%20T%C3%A0i%20Li%E1%BB%87u%20T%E1%BB%95ng%20Quan%20D%E1%BB%B1%20%C3%81n.pdf)
- **10 sơ đồ thiết kế (`docs/diagrams/`):** Kiến trúc tổng thể, Use Case tổng quát, 3 Use Case chi tiết theo phân hệ, 2 Activity Diagrams, Sequence Diagram, BPMN 2.0 (3 Swimlanes) và ERD 6 bảng.

---

## 4. Hướng dẫn chạy cục bộ
```bash
# 1. Cài đặt toàn bộ workspace
pnpm install

# 2. (Tùy chọn) Bật PostgreSQL + pgvector & Redis cục bộ bằng Docker
docker compose up -d

# 3. Sao chép biến môi trường mẫu
cp .env.example .env

# 4. Chạy song song Web PWA (:3000) và NestJS API (:4000)
pnpm dev
```

### Kiểm thử & Build
```bash
pnpm typecheck
pnpm test
pnpm build
```
