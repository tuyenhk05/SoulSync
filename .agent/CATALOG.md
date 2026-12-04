# SoulSync AI Skills & Rules Catalog

Dự án **SoulSync** tổ chức bộ cấu hình AI theo chuẩn mở [agents.md](https://agents.md/), [anthropics/skills](https://github.com/anthropics/skills), [obra/superpowers](https://github.com/obra/superpowers), [sickn33/agentic-awesome-skills](https://github.com/sickn33/agentic-awesome-skills), [VoltAgent/awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills) và [sanjeed5/awesome-cursor-rules-mdc](https://github.com/sanjeed5/awesome-cursor-rules-mdc).

## 1. Quy tắc toàn cục & theo Globs (`.agent/rules/`)
| File | Phạm vi (`globs`) | Nội dung chính |
| :--- | :--- | :--- |
| [AGENTS.md](../AGENTS.md) | Toàn dự án | Kiến trúc Monorepo, lệnh chạy, ràng buộc $0/tháng, bảo mật & định tuyến skill |
| [00-global-soulsync.mdc](rules/00-global-soulsync.mdc) | `**/*` | TypeScript strict, quyền riêng tư vị trí, chống vendor lock-in |
| [01-nextjs-pwa.mdc](rules/01-nextjs-pwa.mdc) | `apps/web/**` | Next.js App Router PWA, Mobile-first, WCAG 2.1 AA |
| [02-nestjs-realtime.mdc](rules/02-nestjs-realtime.mdc) | `apps/api/**` | NestJS modular, Socket.io `/resonance`, Upstash Redis, Gemini 384-dim |
| [03-postgres-pgvector.mdc](rules/03-postgres-pgvector.mdc) | `database/**` | PostgreSQL + `pgvector` HNSW, Geohash 9-cell, ràng buộc DB |

## 2. Bộ 8 Skills cốt lõi (`.agent/skills/`)
| Skill | Nguồn cảm hứng | Khi nào kích hoạt |
| :--- | :--- | :--- |
| `brainstorming` | `obra/superpowers` | Phân tích yêu cầu, cân nhắc chi phí Free Tier & quyền riêng tư trước khi code |
| `writing-plans` | `obra/superpowers` | Chia nhỏ task theo sprint Tuần 1–5 kèm bước kiểm thử |
| `test-driven-development` | `obra/superpowers` | Viết test trước cho Matching, Geohash 9-cell, giới hạn 15 bạn Inner Circle |
| `systematic-debugging` | `obra/superpowers` | Gỡ lỗi theo quy trình 4 bước (pgvector, Socket.io, cold-start, build) |
| `nextjs-pwa-mobile-first` | `VoltAgent` / `sickn33` | Phát triển giao diện PWA Mobile-first trong `apps/web` |
| `nestjs-socketio-realtime` | `sickn33` / `rmyndharis` | Phát triển API NestJS, Socket.io Gateway, Redis & Gemini AI trong `apps/api` |
| `postgres-pgvector-supabase` | `VoltAgent` | Thiết kế SQL migration, truy vấn `pgvector` và RLS tùy chọn |
| `visual-qa-accessibility` | `spencerpauly` | Kiểm tra tương phản màu, kích thước nút chạm ≥ 44px, `prefers-reduced-motion` |
