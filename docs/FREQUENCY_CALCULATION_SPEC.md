# QUY CHUẨN KỸ THUẬT & TOÁN HỌC NGHIÊM NGẶT: ĐỘNG CƠ TÍNH TOÁN TẦN SỐ CON NGƯỜI (SOULSYNC FREQUENCY ENGINE v2.0)

> **Trạng thái:** Đặc tả chuẩn bắt buộc (Normative Specification — RFC 2119: `PHẢI`, `CẤM`, `NÊN`)  
> **Cơ sở khoa học:** [SoulSync - Báo Cáo Phương Pháp Xác Định Tần Số Con Người.pdf](../SoulSync%20-%20B%C3%A1o%20C%C3%A1o%20Ph%C6%B0%C6%A1ng%20Ph%C3%A1p%20X%C3%A1c%20%C4%90%E1%BB%8Bnh%20T%E1%BA%A7n%20S%E1%BB%91%20Con%20Ng%C6%B0%E1%BB%9Di.pdf)  
> **Phạm vi áp dụng:** `packages/shared`, `apps/api` (`sanctuary`, `radar`, `resonance`, `ai-mirror`), `database/migrations`, `apps/web`

---

## 1. Mục tiêu & Nguyên tắc Bất biến (Hard Invariants)

Tài liệu này quy định **chính xác, đơn trị và có thể kiểm chứng tự động (deterministic)** toàn bộ công thức lượng hóa "Tần số Con người" giữa hai người dùng $A$ và $B$ trong **SoulSync**. Mọi lập trình viên và AI Agent khi triển khai tính năng Cộng hưởng Tần số, Vibe Radar hoặc AI Soul Mirror **PHẢI** tuân thủ các bất biến sau:

1. **Đơn trị & Đối xứng (Determinism & Symmetry):** Mọi thành phần $C_{\text{match}}, H_{\text{match}}, S_{\text{match}}$ và điểm tổng $R(A, B)$ **PHẢI** thỏa mãn tính đối xứng tuyệt đối $R(A, B) = R(B, A)$ và thuộc đoạn $[0, 100]$.
2. **Cấm lỗi số học (`NaN`, `Infinity`, âm hoặc > 100):** Mọi phép chia (đặc biệt chia chuẩn vector $\|v_A\|\|v_B\|$) **PHẢI** có phòng vệ chia cho `0`; mọi thành phần đều bị kẹp (clamp) chặt trong $[0, 1]$.
3. **Đồng hồ 24 giờ dạng tròn (Circular Clock Arithmetic):** Mọi phép tính chênh lệch giờ giấc nhịp sinh học ($MSF_{sc}$) **PHẢI** tính theo khoảng cách tròn trên vòng 24 giờ; **CẤM** dùng hiệu tuyến tính $|t_A - t_B|$ đơn thuần (gây sai nghiêm trọng khi so sánh người ngủ `23:30` và `00:30`).
4. **Tổng trọng số chuẩn hóa:** Bộ trọng số $(w_C, w_H, w_S)$ **PHẢI** luôn thỏa $w_C + w_H + w_S = 1.00$ và có mã phiên bản (`algorithm_version`) để phục vụ A/B Testing sau này.
5. **Quyền riêng tư dữ liệu sinh học (Biometric & Schedule Privacy):** **CẤM** trả giờ đi ngủ/thức dậy chi tiết ($SO_w, SE_w, SO_f, SE_f$) hoặc $MSF_{sc}$ chính xác tới từng phút của người lạ trên Vibe Radar; chỉ hiển thị nhãn ngữ nghĩa an toàn (ví dụ: *"Cùng nhịp cú đêm"* hoặc *"Tương đồng nhịp sinh học"*).
6. **Zero-Friction 60 giây:** Luồng khởi tạo tài khoản **CHỈ** hỏi đúng **6 câu hỏi µMCTQ** và **3 thẻ sở thích** trong 60 giây đầu tiên; không bắt người dùng làm bài trắc nghiệm dài.

---

## 2. Trụ cột 1: Tần số Nhịp sinh học — Chronotype Match ($C_{\text{match}}$)

> **Cơ sở nghiên cứu:** Roenneberg et al. (2003) & Ghotbi et al. (2020) — Bộ câu hỏi siêu rút gọn **µMCTQ** (6 câu hỏi).

### 2.1. Dữ liệu đầu vào chuẩn (6 trường µMCTQ)
| Trường dữ liệu | Ký hiệu | Kiểu & Ràng buộc nghiêm ngặt | Ý nghĩa |
|---|---|---|---|
| `workDaysPerWeek` | $WD$ | Integer $\in [0, 7]$, mặc định `5` | Số ngày làm việc/học tập mỗi tuần ($FD = 7 - WD$) |
| `workSleepOnsetMin` | $SO_w$ | Integer $\in [0, 1439]$ (phút từ `00:00`) | Giờ bắt đầu ngủ trung bình ngày làm việc |
| `workSleepEndMin` | $SE_w$ | Integer $\in [0, 1439]$ | Giờ thức dậy trung bình ngày làm việc |
| `freeSleepOnsetMin` | $SO_f$ | Integer $\in [0, 1439]$ | Giờ bắt đầu ngủ trung bình ngày nghỉ |
| `freeSleepEndMin` | $SE_f$ | Integer $\in [0, 1439]$ | Giờ thức dậy trung bình ngày nghỉ |
| `usesAlarmOnFreeDays` | $Alarm_f$ | Boolean, mặc định `false` | Có dùng báo thức vào ngày nghỉ không (đánh dấu độ tin cậy) |

### 2.2. Công thức tính Thời lượng ngủ & Điểm giữa giấc ngủ hiệu chỉnh ($MSF_{sc}$)
Quy đổi phút sang giờ thực ($h = \text{minutes} / 60 \in [0, 24)$):

1. **Thời lượng ngủ (xử lý qua nửa đêm `00:00`):**
   $$SD_w = \frac{(SE_w - SO_w + 1440) \bmod 1440}{60}, \qquad SD_f = \frac{(SE_f - SO_f + 1440) \bmod 1440}{60}$$
   - **Ràng buộc kiểm tra dữ liệu (Validation):** $SD_w \in [2.0, 16.0]$ giờ và $SD_f \in [2.0, 16.0]$ giờ. Nếu ngoài khoảng này, từ chối đầu vào với lỗi validation rõ ràng.

2. **Thời lượng ngủ trung bình tuần ($SD_{\text{week}}$):**
   $$SD_{\text{week}} = \frac{WD \times SD_w + (7 - WD) \times SD_f}{7}$$
   - *Biên đặc biệt:* Nếu $WD = 7$ (không có ngày nghỉ), fallback lấy $SO_f = SO_w$, $SD_f = SD_w$, và gắn cờ `chronotypeConfidence = 'LOW'`.

3. **Điểm giữa giấc ngủ ngày nghỉ ($MSF$) và ngày làm việc ($MSW$):**
   $$MSF = \left(\frac{SO_f}{60} + \frac{SD_f}{2}\right) \bmod 24, \qquad MSW = \left(\frac{SO_w}{60} + \frac{SD_w}{2}\right) \bmod 24$$

4. **Điểm giữa giấc ngủ hiệu chỉnh ($MSF_{sc}$ — Roenneberg et al., 2003):**
   $$MSF_{sc} = \begin{cases} \left(MSF - \dfrac{SD_f - SD_{\text{week}}}{2} + 24\right) \bmod 24 & \text{khi } SD_f > SD_w \\[8pt] MSF & \text{khi } SD_f \le SD_w \end{cases}$$
   - **Độ lệch nhịp xã hội (Social Jetlag — phục vụ AI Soul Mirror):**
     $$SJL = \min\big(|MSF - MSW|,\ 24 - |MSF - MSW|\big)$$
     (Nếu $SJL \ge 2.0$ giờ, AI Soul Mirror **NÊN** gợi ý hoạt động phục hồi giấc ngủ cuối tuần.)
   - **Độ tin cậy:** Nếu `usesAlarmOnFreeDays === true` hoặc $WD = 7$, lưu `chronotypeConfidence = 'LOW'` (vẫn tính $MSF_{sc}$ bình thường để không gián đoạn trải nghiệm).

5. **Phân nhóm Chronotype hiển thị (Ẩn số phút chính xác với người lạ):**
   | Nhãn hệ thống | Khoảng $MSF_{sc}$ | Nhãn hiển thị tiếng Việt |
   |---|---|---|
   | `EARLY_BIRD` | $[0.00, 3.00)$ hoặc $[21.00, 24.00)$ | Nhịp sáng sớm |
   | `INTERMEDIATE` | $[3.00, 4.50)$ | Nhịp cân bằng |
   | `NIGHT_OWL` | $[4.50, 7.50)$ | Nhịp cú đêm |
   | `SHIFT_LATE` | $[7.50, 21.00)$ | Nhịp lệch pha / Ca đêm |

### 2.3. Công thức Độ tương đồng Nhịp sinh học $C_{\text{match}}(A, B)$
Khoảng cách pha sinh học tròn trên đồng hồ 24 giờ:
$$\Delta MSF(A, B) = \min\Big(|MSF_{sc,A} - MSF_{sc,B}|,\ 24 - |MSF_{sc,A} - MSF_{sc,B}|\Big) \in [0, 12]$$

$$C_{\text{match}}(A, B) = \max\left(0,\ 1 - \frac{\Delta MSF(A, B)}{6}\right) \in [0, 1]$$

- Nếu một trong hai người dùng chưa hoàn tất µMCTQ (`msfSc === null`), hệ thống **PHẢI** gán giá trị trung tính $C_{\text{match}} = 0.50$ và đánh dấu `isPartialChronotype = true` (không tự ý đánh tụt về `0` khiến người dùng mới không thấy ai).

---

## 3. Trụ cột 2: Tần số Sở thích & Nhận thức — Homophily Vector ($H_{\text{match}}$)

> **Cơ sở nghiên cứu:** Parkinson et al. (2018) (*Nature Communications*) & McPherson et al. (2001) (*Annual Review of Sociology*).

### 3.1. Chuẩn hóa văn bản đầu vào cho Embedding (Canonical Input Pipeline)
Mọi vector `personality_vector vector(384)` **PHẢI** được sinh từ cùng một khuôn mẫu văn bản cố định để đảm bảo không bị nhiễu ngôn ngữ:

```text
INTERESTS: <danh sách interest_tags đã lowercase, trim, sắp xếp theo bảng chữ cái, phân tách bởi ", ">
AMBIENT_SOUND: <ambient_sound>
RECENT_REFLECTIONS:
1. [<mood_tag_1>] <nội dung mood_entry gần nhất 1 (cắt tối đa 240 ký tự)>
...
5. [<mood_tag_5>] <nội dung mood_entry gần nhất 5 (cắt tối đa 240 ký tự)>
```

- **Quy định kỹ thuật bắt buộc:**
  - Model chuẩn: Gemini `text-embedding-004` với tham số cứng **`outputDimensionality: 384`**.
  - **CẤM** đưa email, số điện thoại, họ tên thật hoặc tọa độ/địa chỉ vào chuỗi tạo embedding.
  - **Bảo vệ Quota Free Tier:** Tính SHA-256 `embedding_source_hash` của chuỗi trên; **CHỈ** gọi lại Gemini API khi `embedding_source_hash` thay đổi và cách lần cập nhật trước ít nhất **60 giây** (debounce).

### 3.2. Công thức Cosine Similarity chuẩn hóa $H_{\text{match}}(A, B)$
$$\text{cos}(v_A, v_B) = \begin{cases} 0 & \text{nếu } \|v_A\| = 0 \text{ hoặc } \|v_B\| = 0 \\[6pt] \dfrac{v_A \cdot v_B}{\|v_A\| \times \|v_B\|} & \text{ngược lại} \end{cases}$$

$$H_{\text{match}}(A, B) = \text{clamp}\big(\text{cos}(v_A, v_B),\ 0,\ 1\big) \in [0, 1]$$

- Trong PostgreSQL (`pgvector`), sử dụng toán tử khoảng cách cosine `<=>` kèm chỉ mục HNSW (`vector_cosine_ops`):
  ```sql
  GREATEST(0.0, LEAST(1.0, 1.0 - (u.personality_vector <=> $1::vector))) AS h_match
  ```

---

## 4. Trụ cột 3: Trạng thái & Tính cách Thực tế — Synchrony Match ($S_{\text{match}}$)

> **Cơ sở nghiên cứu:** Laakasuo et al. (2020) (*Frontiers in Psychology*).

### 4.1. Công thức tổng hợp $S_{\text{match}}(A, B)$
$$S_{\text{match}}(A, B) = 0.50 \times P_{\text{sim}}(A, B) + 0.50 \times M_{\text{realtime}}(A, B) \in [0, 1]$$

### 4.2. Định lượng Độ tương đồng Tính cách $P_{\text{sim}}(A, B)$ (Weighted Big Five L1)
Mỗi người dùng lưu đối tượng JSONB `personality_traits` gồm 5 trục chuẩn hóa trong $[0.0, 1.0]$ (mặc định `0.50` khi mới tạo tài khoản, được cập nhật dần từ thói quen & tùy chọn phong cách sống):

| Trục tính cách (Big Five) | Khóa JSON | Trọng số $w_i$ | Lý do khoa học |
|---|---|---|---|
| Tính kỷ luật / Tận tâm | `conscientiousness` | **0.30** | Trọng số cao nhất theo Laakasuo et al. (2020) — tăng gắn kết và giảm xung đột |
| Hướng ngoại / Hướng nội | `extraversion` | **0.20** | Ảnh hưởng trực tiếp cường độ tương tác xã hội |
| Cởi mở trải nghiệm | `openness` | **0.20** | Liên hệ chặt chẽ với sáng tạo & sở thích mới |
| Dễ chịu / Đồng cảm | `agreeableness` | **0.15** | Thúc đẩy lắng nghe không phán xét |
| Ổn định cảm xúc | `emotionalStability` | **0.15** | Cân bằng năng lượng khi chia sẻ nội tâm |

- **Tổng trọng số:** $0.30 + 0.20 + 0.20 + 0.15 + 0.15 = 1.00$.
- **Công thức bắt buộc:**
  $$P_{\text{sim}}(A, B) = \text{clamp}\left(1 - \sum_{i=1}^{5} w_i \cdot \big|p_{A,i} - p_{B,i}\big|,\ 0,\ 1\right)$$

### 4.3. Ma trận Tương thích Tâm trạng Thời gian thực $M_{\text{realtime}}(A, B)$ (Đối xứng tuyệt đối)
Chuẩn hóa alias đầu vào (tương thích cả tên trong Báo cáo nghiên cứu và hệ thống `MoodTag` hiện tại):
- `focus` $\rightarrow$ `focused`
- `lonely` $\rightarrow$ `healing`
- `energetic` $\rightarrow$ `creative`

Bảng tra cứu cứng (giá trị chỉ thuộc $\{1.0, 0.5, 0.0\}$, đối xứng $M(a,b) = M(b,a)$):

| Tâm trạng $A \backslash B$ | `chill` | `deadline` | `healing` | `creative` | `nostalgic` | `focused` |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **`chill`** | **1.0** | 0.0 | 0.5 | 0.5 | 0.5 | 0.5 |
| **`deadline`** | 0.0 | **1.0** | 0.0 | 0.5 | 0.0 | 0.5 |
| **`healing`** | 0.5 | 0.0 | **1.0** | 0.0 | 0.5 | 0.0 |
| **`creative`** | 0.5 | 0.5 | 0.0 | **1.0** | 0.5 | 0.5 |
| **`nostalgic`** | 0.5 | 0.0 | 0.5 | 0.5 | **1.0** | 0.0 |
| **`focused`** | 0.5 | 0.5 | 0.0 | 0.5 | 0.0 | **1.0** |

> **Giải thích quy ước:** `1.0` = đồng tần số hoàn toàn; `0.5` = bổ trợ tự nhiên (VD: `deadline` ↔ `focused`, `chill` ↔ `healing`, `healing` ↔ `nostalgic`); `0.0` = đối nghịch năng lượng (VD: `deadline` căng thẳng ↔ `chill` hoặc `healing`).

---

## 5. Công thức Tổng hợp Điểm Cộng Hưởng $R(A, B)$ & Ngưỡng Kích hoạt (3 Tầng)

### 5.1. Công thức chuẩn v2.0
$$R(A, B) = \text{round}_2\Big(\big(0.30 \times C_{\text{match}}(A, B) + 0.40 \times H_{\text{match}}(A, B) + 0.30 \times S_{\text{match}}(A, B)\big) \times 100\Big)$$

- **Làm tròn:** Làm tròn tới 2 chữ số thập phân khi lưu vào cột `connections.resonance_score NUMERIC(5,2)`, hiển thị trên UI bằng số nguyên `Math.round(R)` kèm CSS `tabular-nums`.
- **Cơ chế A/B Testing trọng số:** Trọng số được nạp từ cấu hình có phiên bản `RESONANCE_WEIGHTS_V2 = { version: 'v2.0', chronotype: 0.30, homophily: 0.40, synchrony: 0.30 }`. Mọi thử nghiệm A/B **PHẢI** kiểm tra assertion `Math.abs(wC + wH + wS - 1) < 1e-9` trước khi kích hoạt.

### 5.2. Quy chuẩn 3 Tầng Ngưỡng & Hành vi Hệ thống (System Triggers)
*(Thay thế ngưỡng tĩnh 75% chỉ dựa trên sở thích ở bản MVP v1.0 sang mô hình đa trụ cột 70% / 85% theo Báo cáo nghiên cứu.)*

| Tầng (`ResonanceTier`) | Ngưỡng điểm $R(A, B)$ | Trạng thái Hào quang UI | Hành vi Hệ thống Bắt buộc (Server + Client Trigger) |
|---|---|---|---|
| **`DEEP_RESONANCE`** | **$85.00\% \le R \le 100.00\%$** | **Cộng hưởng Sâu** — Hào quang phát sáng nhịp nhàng (tắt nhịp nếu `prefers-reduced-motion`) | Ưu tiên đẩy lên đầu danh sách Vibe Radar; gửi sự kiện rung nhẹ (haptic/visual pulse) khi cả 2 cùng online; mở khóa gợi ý **AI Ice-breaker chuyên sâu** khi cả 2 chấp nhận kết nối. |
| **`GOOD_RESONANCE`** | **$70.00\% \le R < 85.00\%$** | **Đồng Điệu Tốt** — Viền sáng dịu ổn định | Hiển thị trong danh sách khám phá Vibe Radar lân cận (sắp xếp giảm dần theo $R$); cho phép gửi **Silent Pulse** ẩn danh. |
| **`LOW_RESONANCE`** | **$R < 70.00\%$** | **Tần số Khác biệt** — Không kích hoạt hiệu ứng hào quang | **BẮT BUỘC ẨN KHỎI VIBE RADAR** đối với người lạ; chỉ hiển thị bình thường (không bật hiệu ứng cộng hưởng) nếu đã là bạn bè trong `INNER_CIRCLE` (`<= 15` người). |

### 5.3. Quy chuẩn Giải thích Minh bạch (Explainable Match Template)
Mọi thẻ hiển thị trên Radar **PHẢI** kèm 1 câu giải thích ngắn do Backend tổng hợp từ đóng góp cao nhất (KHÔNG lộ tọa độ GPS, KHÔNG lộ giờ ngủ cụ thể của người lạ):
- Nếu $C_{\text{match}} \ge 0.83$: thêm mảnh *"Cùng nhịp `<nhãn Chronotype tiếng Việt>`"*.
- Nếu có `sharedInterests.length > 0`: thêm mảnh *"cùng thích `<top 2 sở thích>`"*.
- Nếu $M_{\text{realtime}} = 1.0$: thêm mảnh *"và đang cùng trạng thái `<nhãn tâm trạng>`"*.
- *Ví dụ đầu ra an toàn:* `"Cùng nhịp cú đêm, cùng thích Lo-fi & Guitar và đang ở trạng thái Tập trung."`

---

## 6. Kiến trúc Truy vấn 2 Pha Tối ưu ($0/tháng — PostgreSQL + pgvector)

Để đảm bảo truy vấn Vibe Radar luôn nhanh `< 150ms` trên gói miễn phí `500MB DB` / `512MB RAM`:
1. **Pha 1 — Lọc thô trên PostgreSQL (Coarse Filter):**
   - Lọc theo **9 ô Geohash lân cận** (`LEFT(u.geohash, $precision) = ANY($nineCells)`), `is_radar_active = TRUE`, `is_banned = FALSE`, loại bỏ người đã bị `BLOCKED`.
   - Tính trước `h_match = GREATEST(0, 1 - (u.personality_vector <=> $myVector))` trên chỉ mục HNSW và lấy **Top 50 ứng viên** có `h_match >= 0.45` (ngưỡng toán học an toàn: nếu `h_match < 0.25`, ngay cả khi `C_match = 1` và `S_match = 1` thì $R < 70\%$!).
2. **Pha 2 — Chấm điểm chính xác trên NestJS Service (Exact Scoring):**
   - Tính chính xác $C_{\text{match}}$, $S_{\text{match}}$, $R(A, B)$, phân tầng `ResonanceTier` và tạo câu Explainable Match trên Top 50 ứng viên.
   - **Loại bỏ toàn bộ ứng viên có $R < 70.00\%$**, sắp xếp giảm dần theo $R(A, B)$, và ẩn danh hoàn toàn (`anonymousAlias`) cho tới khi `connections.status === 'ACCEPTED'`.

---

## 7. Đề xuất Mở rộng Lược đồ CSDL cho Giai đoạn Triển khai (`003_frequency_engine_schema.sql`)

Khi chuyển sang giai đoạn code Frequency Engine v2.0, cần bổ sung migration mới (tách biệt, không phá vỡ `001_initial_schema.sql`):
- Trên bảng `users`:
  - `chronotype_profile JSONB` — lưu 6 trường µMCTQ (chỉ truy cập nội bộ Backend, **CẤM** trả trong public DTO người khác).
  - `msf_sc NUMERIC(4,2)` — lưu giá trị $MSF_{sc} \in [0, 24)$ đã tính sẵn + index phục vụ lọc nhanh.
  - `social_jetlag NUMERIC(4,2)` — lưu độ lệch nhịp xã hội $SJL$ (phục vụ AI Soul Mirror).
  - `chronotype_confidence VARCHAR(10) DEFAULT 'NONE'` (`NONE` | `LOW` | `HIGH`).
  - `personality_traits JSONB DEFAULT '{"conscientiousness":0.5,"extraversion":0.5,"openness":0.5,"agreeableness":0.5,"emotionalStability":0.5}'::jsonb`.
  - `embedding_source_hash VARCHAR(64)` & `embedding_updated_at TIMESTAMPTZ` (chống gọi lặp Gemini API).
- Trên bảng `connections`:
  - `resonance_breakdown JSONB` — lưu `{ version, cMatch, hMatch, sMatch, tier }` để phục vụ kiểm toán và A/B Testing trọng số.

---

## 8. Bộ Golden Test Vectors Bắt buộc (TDD Acceptance Suite)

Khi cài đặt mã nguồn trong `packages/shared` & `apps/api`, bộ unit test **PHẢI** bao phủ và vượt qua chính xác 100% các ca kiểm thử chuẩn dưới đây:

| Mã Test | Đầu vào kiểm thử | Kết quả kỳ vọng bắt buộc |
|---|---|---|
| **GT-01** | **Ví dụ chuẩn PDF (Roenneberg):** $WD=5, SD_w=7.0\text{h}, SO_f=01:00, SE_f=10:00$ ($SD_f=9.0\text{h}$) | $SD_{\text{week}} \approx 7.5714\text{h}$, $MSF = 5.50$ (`05:30`), $MSF_{sc} \approx 4.7857$ (`04:47`) |
| **GT-02** | **Không bù ngủ ($SD_f \le SD_w$):** $WD=5, SD_w=8.0\text{h}, SO_f=23:00, SE_f=07:00$ ($SD_f=8.0\text{h}$) | $MSF = 3.00$, $MSF_{sc} = 3.00$ (bằng đúng $MSF$) |
| **GT-03** | **Khoảng cách tròn qua `00:00`:** $MSF_{sc,A} = 23.50$, $MSF_{sc,B} = 0.50$ | $\Delta MSF = 1.00$ giờ (KHÔNG phải 23.00), $C_{\text{match}} = 1 - 1/6 \approx 0.8333$ |
| **GT-04** | **Lệch pha hoàn toàn ($\ge 6$ giờ):** $MSF_{sc,A} = 2.00$, $MSF_{sc,B} = 9.00$ | $\Delta MSF = 7.00 \Rightarrow C_{\text{match}} = 0.00$ |
| **GT-05** | **Vector rỗng / chuẩn 0:** $v_A = [0,\dots,0]$ | $H_{\text{match}} = 0.00$ (không ném `NaN` / `Infinity`) |
| **GT-06** | **Đối xứng Ma trận tâm trạng:** mọi cặp $(a, b)$ trong 6 `MoodTag` | $M(a,b) = M(b,a)$, $M(a,a) = 1.0$, `deadline` ↔ `chill` $= 0.0$, `deadline` ↔ `focused` $= 0.5$ |
| **GT-07** | **Tầng `DEEP_RESONANCE`:** $C=0.90, H=0.90, S=0.85$ | $R = (0.27 + 0.36 + 0.255) \times 100 = 88.50\% \Rightarrow$ `DEEP_RESONANCE` |
| **GT-08** | **Chặn Radar dưới 70%:** $C=0.50, H=0.65, S=0.60$ | $R = (0.15 + 0.26 + 0.18) \times 100 = 59.00\% \Rightarrow$ `LOW_RESONANCE` (BỊ ẨN khỏi Vibe Radar người lạ, chỉ hiện nếu là `INNER_CIRCLE`) |

---

## 9. Quy chuẩn Định lượng cho 4 Công cụ Giữ chân Tự thân (Single-Player Retention Core)

Nhằm giải quyết bài toán *"Phòng trống" (Cold-Start / Empty-Room Problem)* khi khu vực lân cận chưa có người dùng online cùng lúc, hệ thống **PHẢI** cung cấp 4 giá trị tự thân hoạt động độc lập cho từng cá nhân dựa trên chính dữ liệu tần số của họ:

### 9.1. La bàn Nhịp Sinh học & Khung giờ Đỉnh Năng lượng (`Chrono-Focus Compass`)
Từ điểm giữa giấc ngủ hiệu chỉnh $MSF_{sc} \in [0, 24)$ và thời lượng ngủ trung bình tuần $SD_{\text{week}} \in [2, 16]$ của một người dùng:
1. **Giờ thức dậy sinh học tự nhiên ước tính ($W_{\text{bio}}$):**
   $$W_{\text{bio}} = \left(MSF_{sc} + \frac{SD_{\text{week}}}{2}\right) \bmod 24$$
2. **Giờ bắt đầu hạ nhịp tối ưu trước khi ngủ ($S_{\text{wind}}$):**
   $$S_{\text{wind}} = \left(MSF_{sc} - \frac{SD_{\text{week}}}{2} - 1.0 + 24\right) \bmod 24$$
3. **Hai khung giờ Vàng Tập trung Sâu (Peak Focus Windows — phục vụ đồng hồ Pomodoro 25/50 phút & bộ trộn âm thanh nền):**
   - **Khung Đỉnh 1 (Primary Flow):** $\big[(W_{\text{bio}} + 2.5) \bmod 24,\ (W_{\text{bio}} + 5.5) \bmod 24\big]$
   - **Khung Đỉnh 2 / Sáng tạo Đêm (Secondary / Night-Owl Flow):** $\big[(W_{\text{bio}} + 9.5) \bmod 24,\ (W_{\text{bio}} + 12.5) \bmod 24\big]$

### 9.2. Chỉ số Cân bằng Nhịp Sinh học & Cảnh báo Lệch Nhịp Tức thời (`Bio-Rhythm Index`)
- **Điểm cân bằng nhịp sinh học cá nhân ($B_{\text{score}} \in [0, 100]$):**
  $$B_{\text{score}} = \text{round}\left(100 \times \max\left(0,\ 1 - \frac{SJL}{4.0}\right)\right)$$
- Khi $SJL \ge 2.0$ giờ ($B_{\text{score}} \le 50$), giao diện `Soul Sanctuary` **PHẢI** hiển thị gợi ý *"Phiên Hạ Nhịp 15 phút (Wind-down)"* kèm tổ hợp âm thanh nền dịu nhẹ tại thời điểm $S_{\text{wind}}$.

### 9.3. Nghi thức "Thả trôi 60 Giây" & Phản chiếu Tức thời (`Ephemeral Release & Instant Micro-Reflection`)
- Khi người dùng gửi nhật ký với cờ `isEphemeral = true` (kèm `energyLevel` $\in \{1,2,3,4,5\}$):
  - Nội dung văn bản thô **KHÔNG** lưu vĩnh viễn vào bảng `mood_entries` công khai (chỉ cập nhật thống kê tần số & trả về ngay 1 thẻ phản chiếu thấu cảm 2–3 câu).
  - Để bảo vệ ngân sách `$0/tháng`, phản hồi tức thời ưu tiên đọc từ bộ mẫu tâm lý chuẩn / cache theo cặp `(mood_tag, energy_level)` trước khi gọi Gemini Flash API.

### 9.4. Hộp Tín Hiệu Vượt Không Gian & Thời Gian (`Async Frequency Capsules & Global Fallback`)
- **Điều kiện kích hoạt Global Fallback:** Khi truy vấn Vibe Radar trong bán kính $1\text{–}10\text{km}$ trả về $< 3$ ứng viên đạt $R(A, B) \ge 70.00\%$, Backend **PHẢI** tự động bổ sung danh sách cộng hưởng toàn hệ thống (bỏ điều kiện 9 ô Geohash, nhưng nâng ngưỡng yêu cầu lên **$R(A, B) \ge 80.00\%$** và $|\Delta MSF| \le 1.5\text{ giờ}$) cùng các **Frequency Capsules** (lời nhắn ẩn danh bất đồng bộ do những người có cùng tần số để lại trước đó).

