# SCRUM-296: HLD kiến trúc tổng thể

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S02: HLD] https://bro73.atlassian.net/browse/SCRUM-296 |
| Người làm docs | Từ Phúc Nguyên |
| Người review | Dương Hồng Minh |
| Version hiện tại | 1 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-14 | Từ Phúc Nguyên | Bản đầu |

Nội dung thiết kế nằm ở [`../hld.md`](../hld.md). File này ghi lại các điểm cần reviewer lưu ý khi làm task.

## 1. Chỗ khác với đề cương

Đề cương (SP27_TamTTT_KnowPathAI) chia hai backend: Spring Boot giữ nghiệp vụ, FastAPI giữ "mọi thứ liên quan đến AI". HLD giữ nguyên cách chia này, nhưng chốt rõ thêm hai chỗ đề cương nói chung chung:

| Chỗ | Đề cương | HLD | Lý do |
|---|---|---|---|
| MCP server | Nằm ở FastAPI | Cổng MCP nằm ở `core`, chỉ gọi `ai` cho `search` và `ask` | Token đọc/ghi, quyền, revision đều ở Java; để ở `ai` thì Python phải gọi ngược Java |
| Dữ liệu của `ai` | Không ghi rõ | `ai` không đụng PostgreSQL; core đẩy ngữ cảnh vào, `ai` trả kết quả ra, core lưu | Mỗi loại dữ liệu một service được ghi; không có đường gọi ngược; `ai` không cần migration |

Reviewer nên xác nhận hai điểm này trước, vì chúng đổi cách chia việc giữa người làm Java và người làm Python.

## 2. Quyết định riêng của task

- **Mọi request người dùng đi qua core**, kể cả chat (core relay SSE). Đổi lại: một nơi kiểm quyền, và URL của frontend không đổi khi sau này tách service.
- **Khóa BYOK gửi kèm từng request** từ core sang `ai` thay vì để `ai` hỏi lại core.
- **Graph (F25) tính ở core** từ bảng trang và wikilink, không cần AI.
- **RabbitMQ có từ đầu** cho việc chạy lâu (`job.*` core gửi, `event.*` worker trả), khớp cam kết trong đề cương và task K1.4.
- **Sequence diagram từng luồng chuyển sang LLD (S08)**. HLD chỉ giữ ba sơ đồ: kiến trúc tổng thể, ranh giới Java/Python, triển khai. Description của SCRUM-296 đã sửa theo.

## 3. Code đã dựng so với HLD

Các PR scaffold (#5) và quy tắc coding (#6) đã chỉnh chú thích và tài liệu cho khớp HLD (chiều của token nội bộ, `ai` không gọi ngược core). Phần còn lại là việc của Sprint 1: `AiEngineClient`, cổng MCP và relay SSE ở core.

## 4. Còn mở

Nằm ở mục 8 và 9 của [`../hld.md`](../hld.md): định dạng `job.*` / `event.*`, danh sách endpoint của `ai`, nơi giữ khóa mã hóa BYOK, sơ đồ dữ liệu chi tiết (S03).

Ảnh sơ đồ nằm trong `../hld/`. Repo chỉ giữ ảnh `.png`; file nguồn `.drawio` không đưa vào repo theo lựa chọn của người làm. Sơ đồ đã vẽ lại nhiều lần theo phản hồi; muốn sửa thì vẽ lại.
