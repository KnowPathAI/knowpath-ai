# Tài khoản, workspace và tạo nội dung

Tuấn · [S1.10 · SCRUM-323](https://bro73.atlassian.net/browse/SCRUM-323) do Minh duyệt · [S1.11 · SCRUM-324](https://bro73.atlassian.net/browse/SCRUM-324) do Hải Đăng duyệt · [Kế hoạch](README.md)

Đối chiếu đủ mục **Việc cần làm** của [phần A](https://bro73.atlassian.net/browse/SCRUM-323) và [phần B](https://bro73.atlassian.net/browse/SCRUM-324). Các gợi ý dưới đây chỉ là điểm bắt đầu.

## Phần A — Phân tích module

**Cách đọc trạng thái.** Mọi nội dung chưa được người liên quan trả lời đều mang nhãn ⏳ kèm mã. Câu hỏi đầy đủ theo mã nằm ở [Danh sách chờ xác nhận](#danh-sách-chờ-xác-nhận).

| Nhãn | Ý nghĩa |
|---|---|
| ✅ | Đã ghi trong [HLD](../../hld.md) hoặc [thiết kế database](../../db/design.md). Kèm mã câu hỏi thì là đã được xác nhận |
| 📝 | Đề xuất của Tuấn trong phạm vi module mình phụ trách, chờ Minh duyệt cùng PR |
| ⏳ | Phụ thuộc người khác, **chưa được xác nhận** |
| ⚠️ | Còn bất đồng, xem [bảng bất đồng](#bất-đồng-cần-xử-lý) |
| ✔️ | Tuấn đã chốt trong phạm vi module của mình |
| ❓ | Câu hỏi mở, chốt khi làm LLD |

### Người dùng, mục tiêu và phạm vi

| Người dùng | Mục tiêu |
|---|---|
| Người chưa có tài khoản | Đăng ký, xác minh email, tham gia workspace qua lời mời |
| Thành viên workspace (OWNER, ADMIN, EDITOR, VIEWER) | Làm việc trên nguồn, Wiki, slide và video theo đúng vai trò |
| Khách | Đọc Wiki công khai đã qua kiểm duyệt, không cần đăng nhập |

| Module | Trong phạm vi | Chưa xử lý |
|---|---|---|
| auth | Đăng ký và OTP, đăng nhập, Google, làm mới và thu hồi phiên, khôi phục mật khẩu | Đăng nhập bằng GitHub và Microsoft (mới có nút trong mock UI) |
| workspace | Tạo workspace, mời và gỡ thành viên, vai trò, thư mục, thẻ, chia sẻ Wiki công khai | Quyền riêng cho từng thư mục hoặc từng nguồn |
| generation | Slide từ 1–6 trang Wiki, xuất PPTX và PDF, video có giọng đọc và phụ đề | Slide từ cụm đồ thị, sửa slide trên web, hủy job đang chạy (✔️ T3) |

### Đầu vào, đầu ra và phụ thuộc

| Module | Đầu vào và bên cung cấp | Đầu ra và bên sử dụng | Phụ thuộc cần xác nhận |
|---|---|---|---|
| auth | Email, mật khẩu, OTP hoặc tài khoản Google, do người dùng cung cấp | Access token, refresh token hoặc lỗi. Mọi module trong core dùng danh tính này | Nguyên: ✅ N3, ❓ N4 |
| workspace | Danh tính từ auth, vai trò và hành động | Cho phép hoặc 403, thư mục, thẻ, bản công khai. source, wiki, chat, generation sử dụng | Minh: ✅ M1. Khoa: ✅ K1. Nguyên: ❓ N5 |
| generation | Trang Wiki và phiên bản từ wiki, quyền từ workspace, cấu hình từ người dùng | Slide, PPTX, PDF, MP4, VTT và trạng thái job cho web | Minh: ✅ M2, ✅ M3. Hải Đăng: ✅ H1, ✅ H2, ❓ H3. Nguyên: ✅ N1, ⚠️ N2. Khoa: ✅ K3 |

### Dữ liệu mẫu dùng xuyên suốt

**Mô phỏng — chưa kiểm chứng thực nghiệm.** Mọi tên và số liệu dưới đây là giả định.

| Mã | Dữ liệu |
|---|---|
| WS1 | Workspace "Mạng máy tính" |
| Chi, An, Bình | OWNER, EDITOR và VIEWER của WS1 |
| Dũng | Có tài khoản, không thuộc WS1 |
| S1 | Nguồn `giao-trinh-mang.pdf` |
| P1 | Trang Wiki "Bắt tay ba bước TCP", phiên bản 3, trích dẫn S1 |
| D1 | Deck 8 slide tạo từ P1 phiên bản 3 |
| J1, J2 | Job tạo slide D1 và job tạo video từ D1 |

### Dữ liệu và quyền theo chức năng

Core kiểm mọi quyền trong bảng. `services/ai` không tự kiểm quyền người dùng ✅.

| Module / chức năng | Dữ liệu mẫu đầu vào | Đầu ra dự kiến | Điều kiện truy cập và nơi kiểm tra | Khi bị từ chối | Trạng thái |
|---|---|---|---|---|---|
| auth / đăng ký, xác minh | `an@example.com`, OTP `123456` | Tài khoản PENDING → ACTIVE | OTP đúng, chưa dùng, còn hạn 5 phút. auth kiểm | Báo mã sai hoặc hết hạn, cho gửi lại | 📝 Sai 3 lần phải lấy mã mới |
| auth / đăng nhập | Email, mật khẩu, Remember Me | Access token 15 phút và refresh token | Mật khẩu đúng, tài khoản ACTIVE. auth kiểm | Báo sai thông tin chung, không cho biết email có tồn tại | ✅ Access 15 phút. ✅ N3, ❓ N4 |
| auth / làm mới, thu hồi phiên | Refresh token | Cặp token mới, token cũ bị thu hồi | Digest khớp, chưa thu hồi, còn hạn. auth kiểm | Yêu cầu đăng nhập lại | ✅ N3 |
| workspace / mời thành viên | Chi mời `dung@example.com` làm EDITOR | Lời mời có hạn dùng và thông báo | OWNER, ADMIN. Không mời vào vai trò OWNER ✅ | 403. Đã là thành viên thì báo lỗi | ✔️ T1. ✅ K1 |
| workspace / thư mục, thẻ | An tạo thư mục "Chương 3" | Thư mục mới trong WS1 | OWNER, ADMIN, EDITOR. Tên không trùng trong cùng thư mục cha ✅ | 403 hoặc báo trùng tên | 📝 Vai trò |
| workspace / chia sẻ Wiki | Chi công khai P1 | Bản công khai PENDING, sau kiểm duyệt thành PUBLIC | OWNER, ADMIN. Khách chỉ xem được bản PUBLIC ✅ | Chưa duyệt trả 403, đã tắt trả 410 | ✔️ T1. ❓ N5 |
| source / tải lên, sửa | An tải S1 | Nguồn PENDING và job ingest | OWNER, ADMIN, EDITOR. Core kiểm trước khi tạo job | 403 | ✅ M1 |
| source / ẩn (lưu trữ) | Chi ẩn S1 | S1 không còn trong lượt tìm kiếm mới | OWNER, ADMIN. Core kiểm | An nhận 403 | ✅ M1 |
| generation / tạo slide | An chọn P1, 8 slide, tiếng Việt | J1, sau đó D1 với PPTX và PDF | OWNER, ADMIN, EDITOR. Core kiểm khi nhận yêu cầu | 403, không tạo job | 📝 Vai trò. ✅ H1, ✅ H2 |
| generation / tạo video | An chọn D1, giọng HoaiMy | J2, sau đó MP4 và VTT | Như tạo slide. Giọng phải cùng ngôn ngữ với deck | 403, không tạo job | 📝 Vai trò. ⚠️ N2 (model) |
| generation / xem, tải file | Bình tải MP4 của D1 | Link tải sống 5 phút | Mọi thành viên WS1. Core kiểm **mỗi lần** cấp link | Dũng nhận 403 | ✔️ C1 |

### Ma trận vai trò

Dòng có nhãn 📝 là đề xuất, dòng có nhãn ✔️ đã chốt. Vai trò lấy theo database.

| Hành động | OWNER | ADMIN | EDITOR | VIEWER | Khách | Trạng thái |
|---|---|---|---|---|---|---|
| Mời thành viên | Có | Có | Không | Không | Không | ✔️ T1 |
| Gỡ thành viên, đổi vai trò | Có | Có, trừ OWNER | Không | Không | Không | 📝 |
| Chuyển chủ workspace | Có | Không | Không | Không | Không | 📝 |
| Tạo, sửa thư mục và thẻ | Có | Có | Có | Không | Không | 📝 |
| Tải lên, sửa nguồn | Có | Có | Có | Không | Không | ✅ M1 |
| Ẩn (lưu trữ) nguồn | Có | Có | Không | Không | Không | ✅ M1 |
| Công khai Wiki | Có | Có | Không | Không | Không | ✔️ T1 |
| Gỡ bản công khai | Có ✅ | Có ✅ | Không | Không | Không | ✅ |
| Tạo slide, video | Có | Có | Có | Không | Không | 📝 |
| Xem, tải slide và video | Có | Có | Có | Có | Không | ✔️ C1 |
| Xem Wiki công khai | Có | Có | Có | Có | Có, chỉ bản PUBLIC | ✅ |

✔️ T2. Database có vai trò ADMIN, còn mock UI (SCRUM-311) chỉ có Owner, Editor và Viewer. Sẽ bổ sung ADMIN vào giao diện mời và đổi vai trò. ADMIN của workspace khác với PLATFORM_ADMIN, người quản trị toàn hệ thống.

### Luồng đăng ký, tạo và thu hồi phiên

```mermaid
sequenceDiagram
    actor An
    participant Web
    participant Auth as core / auth
    participant DB as PostgreSQL
    participant Mail as Amazon SES

    An->>Web: Email, mật khẩu
    Web->>Auth: Đăng ký
    Auth->>DB: users PENDING, digest OTP
    Auth->>Mail: Gửi OTP hạn 5 phút
    An->>Web: Nhập OTP
    Web->>Auth: Xác minh
    alt OTP đúng và còn hạn
        Auth->>DB: users ACTIVE, OTP đã dùng
    else OTP sai hoặc hết hạn
        Auth-->>Web: Báo lỗi, cho gửi mã mới
    end
    An->>Web: Đăng nhập
    Web->>Auth: Email, mật khẩu
    Auth->>DB: Lưu digest refresh token
    Auth-->>Web: Access token 15 phút, refresh token
    Note over Web,Auth: Trình duyệt giữ refresh token trong cookie HttpOnly
    Web->>Auth: Làm mới phiên
    Auth->>DB: Thu hồi token cũ, lưu token mới
    An->>Web: Đăng xuất
    Web->>Auth: Thu hồi phiên
    Auth->>DB: Ghi revoked_at
    Note over Web,Auth: Access token đã cấp còn hiệu lực tối đa 15 phút
```

Thu hồi phiên khác với gỡ khỏi workspace. Core đọc vai trò từ database ở mỗi request, nên người bị gỡ mất quyền vào workspace ngay ở request tiếp theo, dù access token còn hạn.

### Luồng từ nguồn đến video

| Bước | Đầu vào | Xử lý và kiểm quyền | Lưu ở đâu | Khi lỗi | Trạng thái |
|---|---|---|---|---|---|
| 1. Nguồn → Wiki | S1 | Module source, wiki. Ngoài phạm vi của Tuấn | S3, PostgreSQL | Minh và Hải Đăng xử lý | ✅ M3, ❓ H3 |
| 2. Chọn trang | P1, 8 slide | Core kiểm quyền của An, khóa P1 ở phiên bản 3 | `jobs` | 403, không tạo job | ✅ H1, ✅ H2 |
| 3. Outline | Nội dung P1 bản 3 | Worker gọi LLM Gateway | Bộ nhớ worker | Timeout, 429, 503: thử lại có giới hạn trong cùng attempt, hết lượt thì FAILED. Sai key, sai model: FAILED ngay | ✅ N1 |
| 4. Slide và lời thoại | Outline | Mỗi slide có ghi chú và ít nhất một trích dẫn khớp với P1 | `slide_decks`, `slide_references`, PPTX và PDF ở S3 | Trích dẫn không khớp thì viết lại, vẫn sai thì FAILED | ❓ H3 |
| 5. Giọng đọc | Lời thoại từng slide | Core kiểm quyền khi An yêu cầu video. Worker gọi TTS qua Gateway ✔️ T5 | File tạm của worker | Timeout, 429, 503: thử lại có giới hạn trong cùng attempt, hết lượt thì FAILED. Sai key, sai model: FAILED ngay | ✅ N1, ⚠️ N2 |
| 6. Phụ đề | Mốc thời gian từng từ | Cộng dồn thời lượng các slide trước | VTT ở S3 | Theo bước 5 | 📝 |
| 7. Video | Ảnh slide, âm thanh | Hình mỗi slide dài bằng âm thanh của slide đó | MP4 ở S3, `generated_files` | FAILED, người dùng thử lại | 📝 |
| 8. Tải file | Yêu cầu tải | Core kiểm quyền lại, cấp link 5 phút | Không lưu link | 403 | ✔️ C1 |

#### Trạng thái job

```mermaid
stateDiagram-v2
    [*] --> PENDING: Core tạo job
    PENDING --> RUNNING: Worker bắt đầu
    RUNNING --> SUCCEEDED: event.generation.done
    RUNNING --> FAILED: event.job.failed
    PENDING --> FAILED: Chờ quá lâu
    RUNNING --> FAILED: Worker ngừng báo
    FAILED --> PENDING: Người dùng thử lại, attempt + 1
    SUCCEEDED --> [*]
```

- ✅ Bốn trạng thái và cột `attempt` đã có trong database. Kết quả trùng hoặc thuộc lượt cũ bị bỏ qua.
- ✅ N1, lỗi tạm thời (timeout, 429, 503): worker gọi lần đầu rồi thử lại tối đa 3 lần trong cùng `attempt` (tối đa 4 lần gọi, theo [HLD](../../hld.md)), hết lượt mới phát `event.job.failed`.
- ✅ N1, lỗi cấu hình (sai key, sai model): worker không thử lại, phát `event.job.failed` ngay.
- Trong cả hai trường hợp, core ghi FAILED đúng một lần cho mỗi `attempt`. `attempt` chỉ tăng khi người có quyền (OWNER, ADMIN, EDITOR) yêu cầu chạy lại.
- ✅ M2: các cột tiến độ, thời điểm gửi job và lần cuối worker báo còn sống. Hai nhánh "chờ quá lâu" và "worker ngừng báo" phụ thuộc các cột này.

**Các ca lỗi của J2**

| Ca | Worker xử lý | Core ghi | `attempt` |
|---|---|---|---|
| TTS trả 503 ở lần gọi đầu, lần sau thành công | Chờ rồi thử lại, chạy tiếp đến hết | SUCCEEDED, không có FAILED | Vẫn là 1 |
| TTS trả 503 → 503 → 503 → 200 | Gọi lần đầu và thử lại 3 lần, thành công ở lần gọi thứ 4 | SUCCEEDED, không có FAILED | Vẫn là 1 |
| TTS trả 503 cả 4 lần gọi | Hết lượt thử lại, phát `event.job.failed` một lần | FAILED một lần | 1 |
| Sai model ngay lần gọi đầu | Không thử lại, phát `event.job.failed` | FAILED một lần | 1. Sửa cấu hình rồi An chạy lại thì thành 2 |

### Thay đổi database

Phần lớn bảng cần dùng đã có ở migration V1, V2, V6 và V7 ✅. Migration đã merge không được sửa, nên mọi thay đổi dưới đây là migration mới.

| Module | Bảng đã có, dùng lại | Cần thêm hoặc sửa | Lý do | Trạng thái |
|---|---|---|---|---|
| auth | `users`, `email_challenges`, `user_sessions` | `user_sessions`: thêm cột mã chuỗi phiên | Refresh token cũ bị dùng lại thì thu hồi đúng chuỗi token của lần đăng nhập đó | 📝 Theo ✅ N3 |
| auth | Chưa có nơi đếm số lần đăng nhập sai | Đếm trong Redis, không thêm bảng | Dữ liệu ngắn hạn, tự hết hạn | 📝 Phụ thuộc ❓ N4 |
| workspace | `workspaces`, `workspace_members`, `workspace_invitations` | `workspaces`: thêm mô tả và khóa file logo | Mock UI có hai trường này, bảng hiện chỉ có tên | ✔️ T4 |
| workspace | `folders`, `tags`, `wiki_publications`, `publication_pages` | Không | Đủ cho phạm vi hiện tại | ❓ N5 |
| generation, job | `jobs` | Thêm `progress_percent`, `progress_stage`, `dispatched_at`, `heartbeat_at` | Hiển thị tiến độ, gửi lại job khi RabbitMQ tắt, phát hiện worker chết | ✅ M2. Cả bốn cột được để trống. Migration nằm trên nhánh code của Tuấn, chưa merge |
| generation | `slide_decks`, `slide_references`, `generated_files` | Không | Nội dung slide và câu trích nằm trong cột `slides` | 📝 |

### Tình huống cần phân tích

**Câu hỏi.** Thành viên tạo slide từ Wiki. Nếu quyền bị thu hồi trong lúc tạo video, ai kiểm tra lại trước khi tải file?

**Trả lời ✔️ C1.** Core kiểm tra lại, tại thời điểm cấp link tải. Worker không kiểm vì không có dữ liệu thành viên và không gọi ngược core ✅.

```mermaid
sequenceDiagram
    actor An
    actor Chi
    participant Core
    participant MQ as RabbitMQ
    participant Worker as generation worker
    participant S3

    An->>Core: Tạo video từ D1
    Core->>Core: Kiểm quyền, An là EDITOR
    Core->>MQ: job.generation.video (J2, attempt 1)
    MQ->>Worker: Nhận J2
    Chi->>Core: Gỡ An khỏi WS1
    alt Render thành công
        Worker->>S3: Lưu MP4, VTT
        Worker->>MQ: event.generation.done
        MQ->>Core: J2 SUCCEEDED, lưu generated_files
        An->>Core: Xin link tải
        Core-->>An: 403, không còn là thành viên
        Chi->>Core: Xin link tải
        Core-->>Chi: Link sống 5 phút
    else TTS lỗi hết lượt thử
        Worker->>MQ: event.job.failed
        MQ->>Core: J2 FAILED, lưu mã lỗi
        An->>Core: Thử lại J2
        Core-->>An: 403
        Chi->>Core: Thử lại J2
        Core->>MQ: J2, attempt 2
    end
```

| Vấn đề | Đề xuất | Lý do |
|---|---|---|
| Job đang chạy | Chạy tiếp | Slide và video thuộc workspace, không thuộc người tạo |
| An xin link mới | 403 | Core kiểm quyền mỗi lần cấp link |
| Link An đã nhận trước khi bị gỡ | Còn dùng được tối đa 5 phút | Link S3 đã ký không thu hồi riêng lẻ được. Đây là rủi ro còn lại |
| Thông báo cho An khi J2 xong | Không gửi | ✅ K3 |

## Phần B — Nghiên cứu và đề xuất

Kế thừa [nghiên cứu slide và video của SCRUM-305](../slide-video.md). So sánh cơ chế quản lý phiên và phân quyền. Đối chiếu phương án tạo PPTX, tổng hợp giọng nói, phụ đề và ghép video theo chất lượng, chi phí và thời gian xử lý.

| Quyết định | Phương án A | Phương án B | Tiêu chí so sánh | Lựa chọn và lý do | Hạn chế |
|---|---|---|---|---|---|
| … | … | … | … | … | … |

Mô tả nguyên lý thuật toán bằng một ví dụ, cách tích hợp với kiến trúc hiện có, rủi ro và phương án dự phòng. Ghi dữ liệu cần dùng, chỉ số và cách đánh giá. Tách kết quả đã kiểm chứng khỏi giả thuyết.

### Nguồn và câu hỏi mở

- Tài liệu gốc, đường dẫn và nhận định được hỗ trợ — …
- Câu hỏi cần chốt, người trả lời và hạn phản hồi — …

## Minh chứng nghiên cứu

### Phần A — Sơ đồ và xác nhận phụ thuộc

Sơ đồ: [đăng ký và phiên](#luồng-đăng-ký-tạo-và-thu-hồi-phiên), [trạng thái job](#trạng-thái-job), [thu hồi quyền khi tạo video, có nhánh lỗi](#tình-huống-cần-phân-tích).

| Dữ liệu trao đổi | Bên gửi → bên nhận | Người xác nhận và ngày | Điểm đã thống nhất hoặc còn vướng |
|---|---|---|---|
| Vai trò, quyết định cho phép hoặc 403 | workspace → source | Minh, 28/12/2026 | M1 đã thống nhất |
| Job, tiến độ, kết quả hoặc lỗi | job ↔ generation | Minh, 28/12/2026 | M2 đã thống nhất |
| Trạng thái lưu trữ của nguồn | source → generation | Minh, 28/12/2026 | M3 đã thống nhất |
| `page_id`, `version`, tiêu đề, markdown | wiki → generation | Hải Đăng, 28/12/2026 | H1, H2 đã thống nhất |
| Trích dẫn của trang Wiki | wiki → generation | Hải Đăng — ❓ chốt khi làm LLD | H3 |
| Yêu cầu sinh nội dung, kết quả hoặc lỗi | generation ↔ llm-gateway | Nguyên, 28/12/2026 | N1 đã thống nhất. N2 còn vướng |
| Danh tính, phiên và giới hạn | auth → các module trong core | Nguyên, 28/12/2026 | N3 đã thống nhất. N4 chốt khi làm LLD |
| Kết quả kiểm duyệt bản công khai | admin → workspace | Nguyên — ❓ chốt khi làm LLD | N5 |
| Thông tin lời mời | workspace → notification | Khoa, 28/12/2026 | K1 đã thống nhất |
| Kết quả job slide, video | job → notification | Khoa, Minh, 28/12/2026 | K3 đã thống nhất |

#### Danh sách chờ xác nhận

Hạn trả lời 29/12/2026. Khi có câu trả lời, ghi kết quả, ngày và link comment vào cột cuối, rồi đổi nhãn ⏳ tương ứng ở phần trên.

| Mã | Người trả lời | Hỏi tại | Nội dung cần xác nhận | Đề xuất của Tuấn | Trả lời, ngày, link |
|---|---|---|---|---|---|
| M1 | Minh | [SCRUM-315](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10201) | Vai trò nào được tải lên, sửa, lưu trữ nguồn? | OWNER, ADMIN, EDITOR. VIEWER chỉ xem | ✅ Minh trả lời 28/12/2026, [trả lời](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10208): đồng ý quyền tải lên, sửa và xem. Đề xuất chỉ OWNER, ADMIN được ẩn. [Tuấn đồng ý](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10211) 28/12/2026 |
| M2 | Minh | [SCRUM-315](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10201) | Dùng chung bảng `jobs` và thêm bốn cột: phần trăm, bước đang chạy, thời điểm gửi, lần cuối worker báo | Dùng chung cho cả ingest | ✅ Minh đồng ý 28/12/2026, [trả lời](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10208). Cả 4 cột được để trống khi chưa có số liệu. Tăng `attempt` thì đặt lại 4 cột, bỏ qua event của lượt cũ |
| M3 | Minh | [SCRUM-315](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10215) | Nguồn bị lưu trữ (ẩn) sau khi đã tạo slide thì sao? | Giữ slide và trích dẫn, báo "Nguồn đã lưu trữ" | ✅ [Minh trả lời](https://github.com/KnowPathAI/knowpath-ai/pull/52#pullrequestreview-6531608506) 28/12/2026: giữ tham chiếu cũ, hiện "Nguồn đã lưu trữ", chặn mở bản gốc đã ẩn, vẫn kiểm quyền khi tải đầu ra. Tuấn đồng ý 28/12/2026 |
| H1 | Hải Đăng | [SCRUM-319](https://bro73.atlassian.net/browse/SCRUM-319?focusedCommentId=10202) | Khóa phiên bản trang lúc bấm tạo slide | Trang sửa sau đó không làm đổi slide | ✅ [Hải Đăng đồng ý](https://bro73.atlassian.net/browse/SCRUM-319?focusedCommentId=10212) 28/12/2026. Muốn dùng bản mới thì tạo lượt mới |
| H2 | Hải Đăng | [SCRUM-319](https://bro73.atlassian.net/browse/SCRUM-319?focusedCommentId=10202) | "Trang đã duyệt" nghĩa là gì khi database không có trạng thái này? | Dùng bản mới nhất của trang chưa lưu trữ | ✅ [Hải Đăng đồng ý](https://bro73.atlassian.net/browse/SCRUM-319?focusedCommentId=10212) 28/12/2026. Không có trạng thái duyệt riêng. Trang đã lưu trữ thì từ chối tạo job |
| N1 | Nguyên | [SCRUM-317](https://bro73.atlassian.net/browse/SCRUM-317?focusedCommentId=10203) | Gateway trả lỗi gì khi mọi provider đều lỗi? Lỗi nào nên thử lại? | Lỗi tạm thời thử lại, lỗi cấu hình dừng ngay | ✅ Nguyên đồng ý, 28/12/2026, [trả lời](https://bro73.atlassian.net/browse/SCRUM-317?focusedCommentId=10205). Lỗi tạm thời (timeout, 429, 503) thử lại có giới hạn, hết lượt thì job lỗi. Lỗi cấu hình (sai key, sai model) dừng ngay |
| N2 | Nguyên | [SCRUM-317](https://bro73.atlassian.net/browse/SCRUM-317?focusedCommentId=10203) | TTS đi trong LLM Gateway (Tuấn viết, Nguyên review). Model đọc tiếng Việt: so sánh thêm model mã nguồn mở với Azure trước khi chốt | TTS trong Gateway, Azure cho production, ZeroTTS hoặc VieNeu-TTS là provider thử nghiệm | ⚠️ Nguyên đề xuất khác, 28/12/2026, [trả lời](https://bro73.atlassian.net/browse/SCRUM-317?focusedCommentId=10205). Vị trí TTS đã thống nhất, model còn mở. Xem [Bất đồng](#bất-đồng-cần-xử-lý) |
| N3 | Nguyên | [SCRUM-317](https://bro73.atlassian.net/browse/SCRUM-317?focusedCommentId=10203) | Trình duyệt giữ refresh token ở đâu? Có chấp nhận access token còn dùng được sau khi thu hồi phiên không? | Cookie HttpOnly. Chấp nhận tối đa 15 phút | ✅ Nguyên đồng ý, 28/12/2026, [trả lời](https://bro73.atlassian.net/browse/SCRUM-317?focusedCommentId=10205) |
| K1 | Khoa | [SCRUM-321](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10204) | Mời người chưa có tài khoản, trong khi `notifications` bắt buộc có `user_id`. Cần thêm dữ liệu gì? Bên nào thử lại khi gửi email lỗi? | Luôn gửi email, thêm thông báo trong app nếu đã có tài khoản. Dữ liệu gửi sang: email, workspace, người mời, vai trò, link, hạn dùng | ✅ Khoa trả lời 28/12/2026, [trả lời](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10206): workspace quản lý lời mời, notification gửi và thử lại email. Thêm `invitation_id`. Trước khi thử lại, notification hỏi workspace xem lời mời còn hiệu lực không. [Tuấn đồng ý](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10209) 28/12/2026: khi gửi lại, workspace tạo link mới cho cùng lời mời, link cũ hết tác dụng |
| K3 | Khoa | [SCRUM-321](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10204) | Ai nhận thông báo khi job xong hoặc lỗi? Bên nào kiểm tra người nhận còn là thành viên? | Người tạo job, mỗi lượt một lần. Không gửi nếu đã bị gỡ | ✅ Khoa trả lời 28/12/2026, [trả lời](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10206): job gửi `workspace_id`, người tạo, `job_id`, `attempt`, trạng thái. Notification hỏi workspace ngay trước khi gửi, mất quyền thì bỏ qua. [Tuấn đồng ý](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10209) 28/12/2026, đề nghị thêm loại job và `deck_id`. [Minh đồng ý](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10213) 28/12/2026: core gửi sự kiện sau khi đã ghi SUCCEEDED hoặc FAILED. Job lỗi trước khi có file thì dùng `job_id` thay cho `deck_id`. Hiện sự kiện từ worker chưa đủ các trường này. Minh đề xuất notification lưu `job_id` và `attempt` để tránh báo trùng, Khoa quyết định khi làm LLD |

#### Đã chốt trong phạm vi của Tuấn

| Mã | Quyết định | Người quyết định, ngày |
|---|---|---|
| C1 | Người tạo mất quyền khi video đang render thì job vẫn chạy tiếp. Core kiểm quyền mỗi lần cấp link tải, link sống 5 phút | Tuấn, 27/12/2026 |
| T1 | Chỉ OWNER và ADMIN được mời thành viên và công khai Wiki | Tuấn, 27/12/2026 |
| T2 | Thêm vai trò ADMIN vào giao diện | Tuấn, 27/12/2026 |
| T3 | Hủy khi đang tạo slide nằm ngoài phạm vi. Mock UI đang có nút hủy, cần bỏ khi làm giao diện thật | Tuấn, 27/12/2026 |
| T4 | Giữ mô tả và logo của workspace, thêm cột vào `workspaces` bằng migration mới | Tuấn, 27/12/2026 |
| T5 | Đưa TTS vào LLM Gateway, Tuấn viết phần này và Nguyên review. [Comment gửi Nguyên](https://bro73.atlassian.net/browse/SCRUM-317?focusedCommentId=10210) | Tuấn, 28/12/2026 |

#### Câu hỏi mở, chốt khi làm LLD

Các câu này không ảnh hưởng đến luồng chính nên chưa cần trả lời trước 29/12/2026.

| Mã | Người trả lời | Nội dung | Đề xuất của Tuấn |
|---|---|---|---|
| H3 | Hải Đăng | Markdown có đánh dấu câu nào dùng trích dẫn nào không? | Nếu chưa, slide trích dẫn đến trang Wiki và phiên bản |
| N4 | Nguyên | Giới hạn số job mỗi người và số lần đăng nhập sai. Bên nào làm? | Chưa có đề xuất số |
| N5 | Nguyên | Bản công khai FLAGGED hoặc HIDDEN trả gì cho khách? Ai chuyển sang PUBLIC sau khi quét? | Mọi trạng thái chưa PUBLIC trả 403, REVOKED trả 410 |

#### Bất đồng cần xử lý

| Phụ thuộc và vấn đề | Đề xuất 1 | Đề xuất 2 | Người quyết định | Hạn xử lý | Kết quả hoặc trạng thái |
|---|---|---|---|---|---|
| M1: quyền lưu trữ (ẩn) nguồn | Tuấn: OWNER, ADMIN, EDITOR | Minh: chỉ OWNER, ADMIN, vì ẩn một nguồn làm cả workspace mất nguồn đó khi tìm kiếm | Tuấn và Minh | 28/12/2026 | ✔️ Thống nhất: chỉ OWNER, ADMIN. [Tuấn đồng ý](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10211) 28/12/2026 |
| N2: vị trí của TTS | Tuấn: ngoài LLM Gateway | Nguyên: trong LLM Gateway | Nguyên | 28/12/2026 | ✔️ Thống nhất: trong Gateway. Tuấn đồng ý 28/12/2026 |
| N2: model đọc tiếng Việt | Tuấn: Azure AI Speech cho production, vì có tài liệu xác nhận mốc từng từ và tốc độ | Nguyên: so sánh thêm model mã nguồn mở rồi mới chốt | Nguyên, Tuấn | 29/12/2026 | ⏳ So sánh thuộc phần B, SCRUM-324. [Đã gửi Nguyên](https://bro73.atlassian.net/browse/SCRUM-317?focusedCommentId=10210) 28/12/2026, chờ trả lời |

### Phần B — Mô phỏng thủ công

Lập bảng quyền cho hai thành viên cùng workspace. Chọn một tài liệu, mô phỏng kiểm quyền, lập outline, viết nội dung một slide, lời thoại và mốc thời gian video. Thử thu hồi quyền trước khi tải video.

**Ghi rõ “Mô phỏng — chưa kiểm chứng thực nghiệm”** bên cạnh kết quả giả định. Không cần viết code. Người đọc phải có thể lần theo dữ liệu để kiểm tra lập luận.

| Bước | Đầu vào cụ thể | Quy tắc hoặc phép tính | Đầu ra dự kiến | Giải thích |
|---|---|---|---|---|
| 1 | … | … | … | … |
| 2 | … | … | … | … |
| Ca lỗi hoặc thay đổi đầu vào | … | … | … | … |

Đối chiếu [yêu cầu về lập luận và nguồn tham khảo](00-mau.md#phần-b--mô-phỏng-thủ-công) trước khi gửi.

## Bảo vệ cuối sprint

**Hải Đăng (reviewer B) chấm toàn bộ 100 điểm** theo [quy trình bảo vệ](00-mau.md#bảo-vệ-cuối-sprint). Minh (reviewer A) duyệt phần A và để lại nhận xét trên PR để Hải Đăng đối chiếu.

### Câu hỏi gợi ý

1. Khi nào chọn phiên lưu phía máy chủ hoặc token JWT?
2. Ở bước nào cần kiểm tra quyền để ngăn truy cập chéo workspace?
3. Nếu lời thoại dài hơn thời lượng slide, bạn điều chỉnh âm thanh, hình và phụ đề thế nào?

### Biên bản phản biện

Ngày bảo vệ · Người chấm — Hải Đăng · Link Jira · Phiên bản tài liệu

| Câu hỏi thực tế | Tóm tắt câu trả lời | Nhận xét của reviewer | Việc cần bổ sung và hạn |
|---|---|---|---|
| … | … | … | … |

### Kết quả bảo vệ

- Nhận xét của reviewer A (link PR) — …
- Dán [phiếu chấm chung](00-mau.md#phiếu-chấm) đã điền điểm và minh chứng vào đây sau buổi bảo vệ.
- Giải thích được nguyên lý cốt lõi — …
- Kết luận của reviewer B và hạn bổ sung nếu có — …

Cập nhật [minh chứng trên Jira](00-mau.md#checklist-evidence-trên-jira) cho từng phần.
