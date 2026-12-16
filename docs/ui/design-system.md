# Design system giao diện KPA

| Thông tin | Nội dung |
|---|---|
| Người làm docs | Từ Phúc Nguyên |
| Người review | Dương Hồng Minh, Hải Đăng |
| Version hiện tại | 0.1 (bản nháp, chưa duyệt) |

| Version | Người làm docs | Thay đổi |
|---|---|---|
| 0.1 | Từ Phúc Nguyên | Bản nháp: token, component, bố cục các trang chính |

Tài liệu chốt giao diện **trước khi** cài đặt: màu, chữ, khoảng cách, component và bố cục từng trang.
Mã giao diện (`apps/web`) làm theo tài liệu này. Chỗ nào tài liệu và mã khác nhau thì sửa tài liệu trước.

## 1. Nguyên tắc

1. **Gu TypingMind:** nền gần như trắng, một màu nhấn xanh, nút bo tròn lớn, chữ đậm rõ phân cấp.
2. **Khung của WeKnora và llm_wiki (nashsu):** thanh điều hướng trái, vùng nội dung, panel chi tiết bên phải.
3. **Wiki và graph theo Obsidian:** cây thư mục, liên kết `[[...]]`, backlinks, graph có bộ lọc, nền tối.
4. **Chỉ học, không chép:** ba nguồn trên chỉ để tham khảo. Mã (llm_wiki là GPL-3.0, WeKnora có license riêng) không đưa vào repo. Logo, icon, ảnh, chữ của họ không dùng.
5. **Một cách làm cho mỗi việc:** một cỡ icon, một kiểu badge, một nút chính mỗi màn hình. Cần cái mới thì thêm vào tài liệu này trước.

## 2. Nguồn tham khảo và lấy gì

| Nguồn | Lấy gì | Không lấy |
|---|---|---|
| TypingMind (app đã đăng nhập, ảnh nhóm chụp) | Màu, nút, ô tìm kiếm, công tắc, thẻ có ô icon màu, tab, danh sách chọn, panel chi tiết | Logo, tên, nội dung |
| WeKnora | Cấu trúc thanh trái (có danh sách hội thoại và thẻ người dùng), settings chia nhóm, trang danh sách | Màu xanh lá, hộp hướng dẫn nhiều bước |
| llm_wiki (nashsu) | Khung 4 vùng, panel đọc bên phải, graph có chú giải loại nút, chat có trích dẫn | Mã nguồn (GPL-3.0) |
| Obsidian | Cây thư mục, backlinks, graph và bảng lọc, nền tối | Plugin, canvas |

Màu của TypingMind đo từ ảnh app và SkillUI: đó là bảng Tailwind **slate + blue-600**. Cái đẹp nằm ở **cách dùng**
(mục 5 và 6), không ở bảng màu.

## 3. Token

Giá trị có nhãn **đo** lấy từ ảnh app TypingMind. Nhãn **đề xuất** là chọn của nhóm, cần duyệt.
Mọi token là biến CSS trong `apps/web/src/styles/tokens.css`. Trong mã không viết mã màu (`#...`) hay kích thước rời.

### 3.1 Màu (chế độ sáng)

| Token | Giá trị | Dùng cho | Nguồn |
|---|---|---|---|
| `--background` | `#ffffff` | Nền trang | đo |
| `--surface` | `#f8fafc` | Nền panel chi tiết, vùng phụ | đo |
| `--rail` | `#f1f5f9` | Thanh điều hướng trái, ô tìm kiếm | đo |
| `--selected` | `#e2e8f0` | Hàng, mục đang chọn | đề xuất (ảnh: xám `#cfd1d4`, quá đục) |
| `--border` | `#e5e7eb` | Viền thẻ, đường kẻ | SkillUI |
| `--foreground` | `#111827` | Chữ chính, tiêu đề | SkillUI |
| `--muted-foreground` | `#6b7280` | Chữ phụ, mô tả | SkillUI |
| `--primary` | `#2563eb` | Nút chính, liên kết, tab đang chọn | đo |
| `--primary-soft` | `#dbeafe` | Nền ô icon tính năng, nhãn thông tin | đo |
| `--ink` | `#0f172a` | Nút tối (hành động phụ nổi bật) | đo |
| `--success` / `--success-soft` | `#16a34a` / `#dcfce7` | Thành công, nhãn "Default" | SkillUI, đo |
| `--danger` | `#dc2626` | Lỗi, xóa | SkillUI |
| `--warning` | `#d97706` | Đang xử lý, cảnh báo | đề xuất |
| `--switch-off` | `#475569` | Công tắc tắt | đo |

Màu loại đối tượng (dùng cho ô icon, nút graph, nhãn loại):

| Loại | Màu | Ghi chú |
|---|---|---|
| Entity | `#2563eb` | xanh |
| Concept | `#8d50f2` | tím (đo) |
| Source | `#f28a0b` | cam (đo) |
| Query | `#0fad83` | xanh ngọc (đo) |
| Overview | `#f8bf12` | vàng (đo) |
| Other | `#5f6a7d` | xám (đo) |

### 3.2 Màu (chế độ tối) — đề xuất

| Token | Giá trị |
|---|---|
| `--background` | `#0b1220` |
| `--surface` | `#111a2e` |
| `--rail` | `#0f172a` |
| `--selected` | `#1e293b` |
| `--border` | `#1e293b` |
| `--foreground` | `#e2e8f0` |
| `--muted-foreground` | `#94a3b8` |
| `--primary` | `#3b82f6` |

Chế độ tối là mặc định của **graph và wiki** (kiểu Obsidian); toàn app mặc định sáng. Có nút chuyển.

### 3.3 Chữ

| Vai trò | Cỡ / độ đậm | Ghi chú |
|---|---|---|
| Tiêu đề trang | 32px / 700 | Có dòng mô tả xám 14px ngay dưới |
| Tiêu đề phần | 20px / 600 | |
| Tiêu đề thẻ | 16px / 600 | |
| Chữ thường | 14px / 400, cao dòng 1.5 | |
| Chữ phụ | 12px / 400 | Không nhỏ hơn 12px |
| Bài wiki | 16px / 400, cao dòng 1.7 | Cột đọc rộng tối đa 720px |
| Code | 13px | `ui-monospace` |

Font chữ là **Inter** (đề xuất; PR #12 đang dùng Geist). Tối đa 4 cỡ chữ trên một màn hình.

### 3.4 Khoảng cách, bo góc, bóng, icon

| Mục | Giá trị |
|---|---|
| Khoảng cách | Lưới 4px: 4, 8, 12, 16, 24, 32, 48 |
| Bo góc | 8px (ô nhập, nút nhỏ), 10px (nút), 12px (thẻ, hàng chọn), 16px (hộp thoại), 999px (nhãn, công tắc). Ước lượng từ ảnh, chốt khi cài đặt |
| Bóng | Chỉ hai bậc: thẻ nổi `0 1px 2px #0f172a0d`, hộp thoại `0 12px 28px #00000012` |
| Icon | Một thư viện (lucide), ba cỡ: 16 (trong chữ, nút), 20 (menu, thẻ), 24 (thanh trái). Nét 1.75 |
| Chuyển động | 150ms cho hover, 200ms cho mở/đóng; tôn trọng `prefers-reduced-motion` |

## 4. Component

Mỗi component có đủ trạng thái: thường, hover, focus (viền xanh 2px), tắt, đang tải, lỗi (nếu có ô nhập).

| Component | Quy cách |
|---|---|
| **Button chính** | Nền `--primary`, chữ trắng, bo 10px, cao 40px. Mỗi màn hình **một** nút chính. Có dạng tách (nút + mũi tên menu) |
| **Button tối** | Nền `--ink`, chữ trắng. Đặt cạnh nút chính cho hành động phụ nổi bật ("Browse agents") |
| **Button viền** | Nền trắng, viền `--border`, chữ đậm. Dùng cho "Install", "View demo" |
| **Button chữ** | Không nền, hover nền `--rail` |
| **Ô tìm kiếm** | Nền `--rail`, không viền, bo 12px, icon kính lúp bên trái |
| **Input / Textarea** | Nền trắng, viền `--border`, bo 8px, focus viền `--primary` |
| **Công tắc** | To (khoảng 52x28px), bật xanh `--primary`, tắt `--switch-off` |
| **Checkbox** | Vuông bo 6px, chọn xanh `--primary`, dấu tích trắng |
| **Badge / nhãn** | Viên thuốc, chữ 12px. Nền nhạt + chữ đậm cùng màu (`--success-soft`/`--success`). Có icon nhỏ khi mang trạng thái (tích, đồng hồ, chấm than), không chỉ dựa vào màu |
| **Thẻ (Card)** | Nền trắng, viền `--border`, bo 12px, đệm 16px, không bóng; hover có bóng nhẹ |
| **Ô icon màu (Tile)** | Vuông bo 8px, 32px, nền màu loại đối tượng, icon trắng 16px |
| **Tab** | Gạch chân `--primary` 2px cho tab chọn, chữ xanh; tab khác chữ xám |
| **Hàng chọn (List row)** | Bo 12px, icon tròn bên trái, tên + mô tả, hành động bên phải; chọn thì nền `--selected` |
| **Thanh trái (Rail)** | Rộng 72px, nền `--rail`, icon 24px + nhãn 12px phía dưới; mục chọn có nền bo 12px. Thẻ người dùng cố định dưới cùng |
| **Panel chi tiết** | Nền `--surface`, bo 16px, cặp "nhãn - giá trị" xếp hàng, nhãn xám |
| **Hộp thoại** | Nền trắng, bo 16px, bóng hộp thoại, nền mờ `#0f172a66` |
| **Bảng** | Không kẻ cột, kẻ ngang mảnh, tiêu đề xám 12px, hàng cao 48px |
| **Toast** | Góc phải dưới, tự tắt sau 4 giây |
| **Trạng thái trống** | Căn giữa: tiêu đề đậm, mô tả xám, **một** nút chính. Không dùng hộp hướng dẫn nhiều bước |

Component riêng của KPA:

| Component | Quy cách |
|---|---|
| **Markdown Reader** | Cột đọc 720px, tiêu đề có dòng phân cách, bảng kẻ ngang, code block nền `--surface` bo 12px, callout nền nhạt viền trái 3px, `[[liên kết]]` màu `--primary`, liên kết hỏng gạch chân đứt |
| **Backlinks** | Danh sách "Được nhắc ở" dưới bài hoặc panel phải: tên trang + đoạn trích 2 dòng |
| **Citation chip** | Viên thuốc nhỏ `[7]` màu `--primary-soft`; bấm thì mở panel đọc nguồn bên phải, cuộn tới đoạn trích |
| **Message bubble** | Người dùng: nền `--ink`, chữ trắng, căn phải. AI: không nền, chữ `--foreground`, có khối "đang suy nghĩ" thu gọn được |
| **Source row** | Hàng: icon loại file, tên, nhãn trạng thái (Ready, Parsing, Failed, mỗi trạng thái có icon riêng), ngày, menu `⋮` |
| **Graph canvas** | Nền tối `#0b1220`, nút tròn theo màu loại, đường nối mảnh mờ, nút chọn sáng và làm mờ phần còn lại |
| **Graph legend + filter** | Chú giải loại nút (thẻ nhỏ góc dưới trái) và bảng Filters / Groups / Display góc trên phải, thu gọn được |

## 5. Bố cục các trang

Chiều rộng tối đa nội dung 1280px. Dưới 768px thanh trái thành thanh dưới.

### 5.1 Khung ứng dụng

```
┌──────┬───────────────────────────────────────────────┐
│ Rail │  Topbar: tên workspace · tìm kiếm · người dùng │
│ 72px ├───────────────────────────────────────────────┤
│      │                                               │
│ Chat │               Vùng nội dung                    │
│ Wiki │                                               │
│ Graph│                                               │
│ Nguồn│                                               │
│ Học  │                                               │
│ ⚙    │                                               │
│ [👤] │                                               │
└──────┴───────────────────────────────────────────────┘
```

Không có dải demo trong bản sản phẩm; công cụ dev (đổi role, reset demo) nằm trong menu người dùng, chỉ hiện khi ở chế độ dev.

### 5.2 Wiki (kiểu Obsidian)

```
┌──────┬────────────────┬──────────────────────────┬──────────────┐
│ Rail │ Cây wiki       │ Tab: trang A │ trang B │ + │  Backlinks   │
│      │ ▾ concepts     │                          │  Mục lục     │
│      │ ▾ entities     │   # Tiêu đề              │  Graph cục   │
│      │ ▾ sources      │   Nội dung, [[link]]     │  bộ          │
│      │ ▸ queries      │                          │              │
└──────┴────────────────┴──────────────────────────┴──────────────┘
```

Cột trái trong là cây wiki (có số đếm từng nhóm, ô tìm kiếm trên cùng). Panel phải thu gọn được. Nền tối là mặc định.

### 5.3 Graph

```
┌──────┬────────────────┬────────────────────────────────┬────────┐
│ Rail │ Cây wiki       │  Tiêu đề · 70 trang · 154 liên │ Panel  │
│      │ (giữ nguyên)   │  kết              [Type][Cộng  │ đọc    │
│      │                │   đồng][Insights][↻]  [Filters]│ trang  │
│      │                │        ● ─── ●                  │ đang   │
│      │                │      ●   ●─────●   [+][-][⤢]   │ chọn   │
│      │                │  [Chú giải loại nút]           │        │
└──────┴────────────────┴────────────────────────────────┴────────┘
```

Bấm một nút: mở trang đó ở panel phải, giữ nguyên graph.

### 5.4 Chat có trích dẫn

```
┌──────┬──────────────┬────────────────────────────────┬──────────┐
│ Rail │ Lịch sử chat │  Hội thoại                     │ Nguồn    │
│      │ [+ Chat mới] │   (người dùng)        [bong bóng]│ [7] mở ra│
│      │ • Câu hỏi 1  │   Trả lời kèm [3] [7]          │ đoạn trích│
│      │ • Câu hỏi 2  │  ┌──────────────────────────┐  │ đã tô    │
│      │              │  │ Nhập câu hỏi…  [@ nguồn] ➤│  │ sáng     │
└──────┴──────────────┴──└──────────────────────────┘──┴──────────┘
```

Hội thoại trống: ô nhập nằm giữa trang, kèm câu gợi ý. `@` chọn phạm vi nguồn.

### 5.5 Danh sách và chi tiết (Nguồn, Model, Thành viên)

```
┌──────┬─────────────────────────────────────────────────────┐
│ Rail │ Tiêu đề trang + mô tả                [Nút chính]     │
│      │ Tab ─────────────────────────────────────────────── │
│      │ [Tìm kiếm]  [Lọc]  [Sắp xếp]                        │
│      │ ┌ Danh sách (hàng chọn) ┐ ┌ Panel chi tiết ────────┐ │
└──────┴─────────────────────────────────────────────────────┘
```

Nguồn dạng bảng, danh sách ít cột thì dạng hàng chọn + panel chi tiết bên phải. Không có tab Starred/Recent.

### 5.6 Cài đặt

Trang riêng cho phần nặng (workspace, thành viên, model, khóa API). Hộp thoại nhanh cho ngôn ngữ, giao diện, cỡ chữ,
mở từ thẻ người dùng. Thanh trái trong chia nhóm: Tài khoản, Workspace, Model, Tích hợp.

## 6. Quy tắc dùng

| Làm | Không làm |
|---|---|
| Một nút chính mỗi màn hình, hành động phụ dùng nút viền hoặc nút tối | Hai nút xanh cạnh nhau |
| Nền trắng, chỉ dùng `--rail` cho thanh trái và ô tìm kiếm | Phủ màu xanh nhạt lên cả hero, sidebar, banner |
| Trạng thái = màu + icon + chữ | Trạng thái chỉ khác màu |
| Chia vùng bằng khoảng trắng và đường kẻ mảnh | Bọc mọi khối trong thẻ có viền |
| Một cỡ icon cho một ngữ cảnh (cạnh chữ 16, menu 20, thanh trái 24) | `size={15}`, `size={17}` rải rác |
| Thêm `variant` cho component khi cần kiểu mới | `!important`, ghi đè class ở trang |
| Banner thông báo tối đa một cái mỗi trang | Lặp "Planned integration" nhiều chỗ |
| Chữ nội dung thật | Chữ giữ chỗ ("Sample content", "Interactive prototype") |

## 7. Việc còn mở

| Việc | Ghi chú |
|---|---|
| Duyệt token (mục 3) | Màu nhãn **đề xuất** và bo góc ước lượng cần chốt bằng thử trên trang mẫu |
| Font | Đã chốt Inter (giống TypingMind), bỏ Geist khỏi dependency |
| Bộ icon | lucide hiện có; cần kiểm tra có đủ icon cho loại nút graph, loại nguồn |
| Chế độ tối của toàn app | Mới chốt cho graph và wiki |
| Landing | Làm sau cùng, nội dung thật, tham khảo Obsidian và Linear |
| Chế độ trả lời của chat (nhanh, sâu) | Để sau |

## 8. Cấu trúc code `apps/web/src`

| Thư mục | Chứa gì |
|---|---|
| `app/` | Router, provider, khung ứng dụng. Không chứa logic nghiệp vụ |
| `features/<domain>/pages/` | Trang của từng domain (`PascalCase.tsx`). Trang chỉ ghép component, không tự dựng style |
| `components/ui/` | Phần tử nhỏ, không biết nghiệp vụ: Button, Input, Switch, Badge, Tabs, Dialog... |
| `components/charts/` | Biểu đồ SVG: Line, Bar, Sparkline, Donut (`chart-scale.ts` + `chart-axes.tsx` dùng chung) |
| `components/shared/` | Component ghép từ `ui/`, dùng ở nhiều trang: PageHeader, EmptyState, ErrorState, KpiCard, SettingRow, WikiTree... |
| `hooks/`, `lib/`, `types/` | Hook dùng chung (`use-theme`), hàm thuần, kiểu dùng chung |
| `mocks/` | Dữ liệu giả cho mock UI; chỉ `features/` được import, `components/` thì không |

Quy tắc: một component chính mỗi file, tên file `kebab-case.tsx`; `components/` không import từ `features/` hay `mocks/`; trang mới tìm component có sẵn ở `/design` trước khi viết mới. Trang `/design` là kho mẫu, chia hai nhóm: Basics (Colors, Buttons & forms, Navigation, Data display, Feedback) và Composed (Dashboard, KPA components, Form patterns).

Chỗ để trống cho người phụ trách: `components/shared/graph-canvas.tsx` (Graph) và `features/sources/pages/SourcesPage.tsx` (Nguồn). Giữ nguyên props của `GraphCanvas`.

## 9. Thứ tự cài đặt (sau khi duyệt)

1. Token và font (`tokens.css`).
2. Component nguyên tử: Button, Input, Badge, Switch, Checkbox, Card, Tab, Dialog.
3. Rail và khung ứng dụng.
4. Trang mẫu: Wiki, Graph, Chat. Nhân ra các trang còn lại sau.

Mỗi bước là PR riêng, mỗi component kèm ảnh chụp trước và sau. Phân việc theo task Jira của từng người.
