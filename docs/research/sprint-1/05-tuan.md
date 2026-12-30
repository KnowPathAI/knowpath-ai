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
| generation | `slide_decks`, `slide_references`, `generated_files` | Không đổi cấu trúc. Đổi quy ước `object_key`: thêm `{job_id}/{attempt}` vào đường dẫn S3 | Nội dung slide và câu trích nằm trong cột `slides`. Khóa duy nhất `(workspace_id, job_id, format)` vẫn đúng vì mỗi job chỉ có một lượt được chấp nhận | 📝 |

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
        Core->>Core: Ghi Chi vào requested_by, ghi audit_events lượt 1 của An
        Core->>MQ: J2, attempt 2, người yêu cầu là Chi
        MQ->>Worker: Nhận J2 attempt 2
        Worker->>S3: Lưu MP4, VTT của attempt 2
        Worker->>MQ: event.generation.done
        MQ->>Core: J2 SUCCEEDED, lưu generated_files
        Core->>Core: Hỏi workspace, Chi còn là thành viên thì gửi thông báo
        Core-->>Chi: Thông báo kết quả attempt 2
    end
```

**Nhánh worker cũ báo muộn.** Worker của attempt 1 chưa chết hẳn, chỉ ngừng báo quá lâu. Core đã ghi FAILED cho attempt 1, Chi chạy attempt 2 và attempt 2 đã SUCCEEDED. Sau đó worker cũ mới upload xong.

```mermaid
sequenceDiagram
    actor Chi
    participant Core
    participant W1 as worker attempt 1
    participant W2 as worker attempt 2
    participant S3

    Core->>Core: Attempt 1 ngừng báo, ghi FAILED
    Chi->>Core: Thử lại J2
    Core->>W2: J2, attempt 2
    W2->>S3: Lưu decks/WS1/D1/J2/2/lecture.mp4, lecture.vtt
    W2->>Core: event.generation.done, attempt 2
    Core->>Core: Attempt 2 là lượt đang chạy, SUCCEEDED, lưu generated_files
    W1->>S3: Lưu decks/WS1/D1/J2/1/lecture.mp4, lecture.vtt
    W1->>Core: event.generation.done, attempt 1
    Core->>Core: Attempt 1 là lượt cũ, bỏ qua, không ghi generated_files
    Chi->>Core: Xin link tải
    Core-->>Chi: Link tới file của attempt 2
```

| Vấn đề | Đề xuất | Lý do |
|---|---|---|
| Job đang chạy | Chạy tiếp | Slide và video thuộc workspace, không thuộc người tạo |
| An xin link mới | 403 | Core kiểm quyền mỗi lần cấp link |
| Link An đã nhận trước khi bị gỡ | Còn dùng được tối đa 5 phút | Link S3 đã ký không thu hồi riêng lẻ được. Đây là rủi ro còn lại |
| Thông báo cho An khi J2 xong | Không gửi | ✅ K3 |
| Người yêu cầu của attempt 2 | Khi Chi thử lại, core ghi đè `jobs.requested_by` thành Chi và ghi một dòng `audit_events` về người yêu cầu attempt 1 (An). Không thêm cột | `jobs` chỉ có một hàng cho mỗi job. Hạn mức theo `requested_by` ([design.md](../../db/design.md)) và thông báo K3 gửi cho người tạo của lượt đang chạy, nên Chi phải là người đó thì mới nhận kết quả |
| Hạn mức của attempt 1 và attempt 2 | Chưa chốt: attempt 1 đã tính cho An, attempt 2 tính cho Chi hay trừ lại | Hạn mức thuộc Nguyên. Xem câu hỏi cần chốt ở Phần B |
| Chi cũng bị gỡ trước khi attempt 2 xong | Job chạy tiếp, không gửi thông báo | Cùng quy tắc K3: bỏ qua nếu người nhận mất quyền |
| Worker của attempt cũ upload sau khi attempt mới đã xong | Khóa S3 có `job_id` và `attempt`: `decks/{workspace}/{deck_id}/{job_id}/{attempt}/lecture.mp4`. Core chỉ ghi `generated_files` khi event thuộc `attempt` đang chạy | Worker upload trước khi phát event, nên chỉ riêng việc core bỏ qua event cũ (M2) chưa ngăn được việc ghi đè file. Tách khóa thì file attempt 1 không chạm file attempt 2. Khóa này thay quy ước `decks/{workspace}/{deck_id}/...` ở [slide-video.md](../slide-video.md), áp dụng cho PPTX, PDF, MP4 và VTT |
| File mồ côi của attempt cũ trên S3 | Dọn bằng lifecycle rule của bucket theo tiền tố `decks/`. Chưa chốt thời hạn | Không có hàng `generated_files` trỏ tới file đó, người dùng không tải được |

**Việc cần nhớ khi làm task code F34, F35.** Các điểm này chưa là yêu cầu của task nào. Ghi lại để đưa vào spec `docs/specs/generation/` khi bắt đầu code.

1. Spec ghi quy ước khóa S3 `{job_id}/{attempt}` cho PPTX, PDF, MP4 và VTT.
2. Message job và event từ worker mang `job_id` và `attempt`. Phối hợp với Minh (worker framework) và Khoa (K3).
3. Core chỉ ghi `generated_files` khi event thuộc `attempt` đang chạy. Có test cho ca worker cũ báo muộn: Chi vẫn tải đúng file của attempt 2.
4. Thử lại thì core ghi đè `requested_by` và ghi `audit_events` cho người yêu cầu lượt trước. Có test cho ca An bị gỡ, Chi chạy lại và nhận thông báo.
5. Cấu hình lifecycle rule dọn file mồ côi trên S3 khi làm hạ tầng. Chờ Nguyên trả lời về hạn mức của job chạy lại.

## Phần B — Nghiên cứu và đề xuất

Kế thừa [nghiên cứu slide và video của SCRUM-305](../slide-video.md). Phần này bổ sung quản lý phiên, phân quyền và đối chiếu lại các lựa chọn với nguồn chính thức. Mã nguồn dạng [S1] dẫn tới bảng [Nguồn](#nguồn-và-câu-hỏi-mở). Nhãn ⏳ dẫn tới [Danh sách chờ xác nhận](#danh-sách-chờ-xác-nhận).

**Đã đo và chưa đo.** Số ghi "đo ở spike" lấy từ [bench.md](../../../spikes/slide-video/bench.md), chạy ngày 16/12/2026 trên máy cá nhân. Các số còn lại là phép tính hoặc giả định.

### Tóm tắt lựa chọn

| Quyết định | Phương án A | Phương án B | Tiêu chí so sánh | Lựa chọn và lý do | Hạn chế |
|---|---|---|---|---|---|
| Quản lý phiên | Phiên lưu phía máy chủ, cookie chứa mã ngẫu nhiên | JWT ngắn hạn kèm refresh token xoay vòng | Thu hồi, tải database, dùng chung cho nhiều client | **B.** HLD đã chọn JWT 15 phút. Refresh token vẫn lưu phía máy chủ nên thu hồi được | Access token đã cấp còn dùng được tối đa 15 phút |
| Nơi giữ refresh token | `localStorage` | Cookie HttpOnly, Secure, SameSite | Chống đánh cắp qua XSS, dễ triển khai | **B** ✅ N3. JavaScript không đọc được cookie HttpOnly [S3], [S5] | Phải chống CSRF, API refresh phải đổi cách trả token |
| Mô hình quyền | RBAC, bốn vai trò theo workspace | ABAC hoặc ReBAC, theo thuộc tính hoặc quan hệ | Dễ hiểu, dễ kiểm thử, độ chi tiết | **A.** Bốn vai trò đủ cho phạm vi hiện tại, database đã có | Không cấp quyền riêng cho từng thư mục |
| Nơi lấy vai trò | Ghi vai trò workspace vào JWT | Đọc database ở mỗi request | Tốc độ, độ trễ khi thu hồi | **B.** Thu hồi có hiệu lực ngay ở request sau | Thêm một truy vấn mỗi request |
| Tạo PPTX | python-pptx | PptxGenJS, Marp | Sửa được, có ghi chú, runtime | **A.** Chữ sửa được, cùng Python với `services/ai` | Phải tự dàn trang và chống tràn chữ |
| Giọng đọc | Azure AI Speech | ZeroTTS, VieNeu-TTS v3 Turbo, Google, Piper | Tiếng Việt, mốc từng từ, tốc độ đọc, chi phí, giấy phép, dữ liệu | **A cho production** ⚠️ N2. Có tài liệu xác nhận mốc từng từ và tốc độ. Model mã nguồn mở thử sau | Thêm nhà cung cấp ngoài AWS. Chưa nghe thử giọng nào |
| Đồng bộ phụ đề | Mốc từng từ do TTS trả về | Căn lại bằng WhisperX | Độ khớp, thời gian xử lý | **A.** Không cần thêm bước nhận dạng | Mốc từ không có dấu câu, phải lấy lại từ lời thoại |
| Ghép video | FFmpeg CLI | MoviePy, Remotion | Tốc độ, độ lệch, phụ thuộc | **A.** Lệch tối đa 0,032 s, đo ở spike | Lệnh dài, phải sinh bằng code |

### 1. Quản lý phiên

**Nguyên lý.** Máy chủ kiểm access token bằng JWT, dựa vào key và `exp` để xác định hợp lệ, không tra database. Sau khi đăng xuất xong, access token còn dùng được 15 phút. Refresh token bị chặn bằng cách kiểm tra trường `revoked_at` và kiểm tra phiên đang hoạt động trong database. Chấp nhận khe hở này vì tiết kiệm chi phí.

| Tiêu chí | Phiên phía máy chủ | JWT và refresh token xoay vòng |
|---|---|---|
| Thu hồi | Ngay lập tức | Chặn làm mới ngay, access token cũ sống nốt tối đa 15 phút |
| Tra cứu phiên | Mỗi request | Chỉ khi làm mới |
| Nhiều client | Phù hợp nhất với trình duyệt | Web, MCP và service nội bộ cùng dùng một kiểu token |
| Lộ token | Kẻ xấu dùng được tới khi phiên bị xóa | Access token hết hạn nhanh. Refresh token dùng lại có thể bị phát hiện |

**Phản biện.** OWASP khuyên ứng dụng web truyền thống nên ưu tiên phiên phía máy chủ, vì phiên không trạng thái khó thu hồi, đăng xuất và đổi quyền [S4]. KnowPath giảm nhược điểm đó bằng ba cách: access token chỉ sống 15 phút, refresh token được lưu và thu hồi trong `user_sessions`, vai trò trong workspace không nằm trong token.

**Refresh token xoay vòng.** Mỗi lần làm mới, máy chủ cấp token mới và vô hiệu token cũ. Nếu token cũ xuất hiện lần nữa, có thể token đã bị đánh cắp. Theo cơ chế xoay vòng trong RFC 9700, máy chủ thu hồi luôn refresh token đang hoạt động trong trường hợp này [S2]. RFC này viết cho OAuth 2.0, ở đây áp dụng tương tự cho phiên của core.

**Việc cần bổ sung.** Bảng `user_sessions` chưa có cột nối các token thuộc cùng một lần đăng nhập. Muốn thu hồi đúng chuỗi token khi phát hiện dùng lại thì cần thêm cột, hoặc thu hồi mọi phiên của người dùng.

**Dự phòng.** Nếu 15 phút là quá dài, rút ngắn hạn access token hoặc thêm danh sách chặn trong Redis.

### 2. Phân quyền

**Nguyên lý.** RBAC là cách phân quyền theo vai trò: mỗi người được gán một vai trò, mỗi vai trò có sẵn một nhóm quyền. Ví dụ trong WS1, An là EDITOR nên được tạo slide, còn Bình là VIEWER nên chỉ xem và tải, không được tạo. Máy chủ không cần nhớ quyền của từng người, chỉ cần biết vai trò rồi tra xem vai trò đó được làm gì. ABAC thì xét thêm thuộc tính của người, tài liệu và hoàn cảnh. ReBAC xét quan hệ giữa người và tài nguyên, ví dụ "An sửa được trang này vì An là người sửa của thư mục chứa nó".

| Tiêu chí | RBAC | ABAC hoặc ReBAC |
|---|---|---|
| Số quy tắc cần kiểm thử | Ít, theo vai trò và hành động | Nhiều hơn, theo tổ hợp thuộc tính hoặc quan hệ |
| Quyền riêng từng tài liệu | Không, trừ khi thêm vai trò | Có |
| Phù hợp hiện tại | Có, bốn vai trò đã nằm trong database | Cần thêm dữ liệu và bộ đánh giá quy tắc |

**Phản biện.** OWASP khuyên nên ưu tiên ABAC và ReBAC hơn RBAC, vì chúng cho phép cấp quyền riêng cho từng tài liệu [S6]. KnowPath vẫn chọn RBAC vì quyền hiện chỉ khác nhau theo workspace, chưa có nhu cầu chia sẻ riêng từng thư mục hay từng trang. Bốn vai trò đã có sẵn trong database nên ít quy tắc hơn, dễ hiểu và dễ kiểm thử. Khi cần chia sẻ riêng một thư mục cho một người, đó là lúc xem lại quyết định này.

**Quy tắc áp dụng**, theo OWASP [S6]: mặc định từ chối, kiểm quyền ở mọi request. Core thực hiện theo thứ tự:

1. Kiểm chữ ký và hạn token để biết người gọi là ai.
2. Đọc vai trò của người đó trong workspace từ database. Không có thì trả 403.
3. So vai trò với hành động.
4. Truy vấn dữ liệu luôn lọc theo `workspace_id`.

Bước 4 ngăn trường hợp người dùng có quyền ở workspace của mình nhưng gửi mã tài liệu của workspace khác.

**Quyền với file.** Link S3 đã ký là quyền trao cho bất kỳ ai cầm link, tới khi hết hạn. Nếu đang tải mà link hết hạn, lượt tải đó vẫn chạy tiếp [S8]. Vì vậy core chỉ cấp link sau khi kiểm quyền và để link sống 5 phút ✔️ C1.

### 3. Tạo PPTX

**Nguyên lý.** python-pptx tạo file PPTX bằng code: tiêu đề, các ý và ghi chú người nói của mỗi slide được ghi thành chữ thật, nên mở bằng PowerPoint vẫn sửa được [S9]. Thư viện này chỉ ghi file chứ không hiển thị slide, nên không biết chữ có tràn khung hay không. Vì vậy worker giới hạn độ dài từ đầu: tiêu đề tối đa 60 ký tự, tối đa 6 ý, mỗi ý tối đa 90 ký tự. Marp mặc định xuất slide thành ảnh nền nên không sửa được chữ, vì vậy không chọn [S11].

| Tiêu chí | python-pptx | PptxGenJS | Marp |
|---|---|---|---|
| Chữ sửa được trong PowerPoint | Có | Có | Mặc định là ảnh nền dựng sẵn. Chế độ sửa được còn thử nghiệm và không hỗ trợ ghi chú [S11] |
| Ghi chú người nói | Có [S9] | Có [S10] | Có ở chế độ mặc định |
| Runtime | Python, đã có trong worker | Node.js hoặc trình duyệt, phải thêm | Node.js, chế độ sửa được cần thêm trình duyệt và LibreOffice |
| Thời gian | 0,25 s cho 3 slide, đo ở spike | Chưa thử | Chưa thử |
| Chi phí | Miễn phí | Miễn phí | Miễn phí |

**Chống tràn chữ.** python-pptx ghi file chứ không hiển thị slide, nên không biết chắc chữ có tràn hay không. Worker giới hạn từ đầu: tiêu đề tối đa 60 ký tự, 6 ý, mỗi ý 90 ký tự.

**Dự phòng.** PptxGenJS, vì cũng tạo chữ sửa được và có ghi chú.

### 4. Giọng đọc (TTS)

**Nguyên lý.** TTS (Text-to-Speech) chuyển lời thoại của từng slide thành file âm thanh. Để phụ đề hiện đúng nhịp, cần biết thêm từng từ được đọc lúc nào. Azure AI Speech trả mốc này qua sự kiện `WordBoundary` [S13], còn tài liệu của ZeroTTS, VieNeu-TTS và KorvaTTS không nêu, nên nếu dùng phải bù bằng cách đọc từng câu riêng, dùng WhisperX hoặc chia theo độ dài chữ. Vì vậy production dùng Azure, còn Gateway thiết kế để đổi được nhà cung cấp và trả danh sách từ rỗng khi dịch vụ không có mốc.

**Vị trí trong kiến trúc.** Nguyên đề xuất TTS nằm trong LLM Gateway ([comment trên SCRUM-317](https://bro73.atlassian.net/browse/SCRUM-317?focusedCommentId=10205)). Tuấn đồng ý ngày 28/12/2026 và sẽ tự viết phần này, Nguyên review. Gateway hiện có ba thao tác `chat`, `embed`, `rerank` và gọi vendor qua LiteLLM. TTS sẽ là thao tác thứ tư (tạm gọi là `speak`): nhận văn bản, giọng, tốc độ, trả về âm thanh và danh sách từ kèm thời điểm. Theo đọc code, Azure SDK và edge-tts không đi qua LiteLLM nên đây là một nhánh provider riêng, cần Nguyên xác nhận cách thêm ⏳ N2.

#### 4a. Dịch vụ đám mây và Piper

| Tiêu chí | Azure AI Speech | Google Chirp 3 HD | Amazon Polly | Piper |
|---|---|---|---|---|
| Tiếng Việt | HoaiMy, NamMinh [S12] | Có vi-VN [S15] | **Không** [S17] | Có vi_VN [S18] |
| Mốc từng từ | Có. Sự kiện WordBoundary cho biết vị trí thời gian của từng từ [S13] | Chưa xác minh | Có, nhưng không có giọng Việt | Chưa xác minh |
| Miễn phí mỗi tháng | 0,5 triệu ký tự [S14] | 1 triệu ký tự [S16] | Không xét | Không tính theo ký tự, tốn máy chủ |
| Giá sau miễn phí | Chưa xác minh, trang giá không hiện số khi tra | 30 USD cho 1 triệu ký tự [S16] | Không xét | Không có |
| Dữ liệu gửi ra ngoài | Có. Microsoft nêu không lưu văn bản khi tổng hợp thời gian thực [S19] | Có | Có | Không |
| Giấy phép cần lưu ý | Dịch vụ | Dịch vụ | Dịch vụ | Bản đang phát triển dùng GPL-3.0 [S18] |

#### 4b. Model mã nguồn mở theo gợi ý của Nguyên

Mọi số tốc độ dưới đây do chính dự án công bố, trên máy của họ. Chưa có bên thứ ba kiểm chứng và chưa chạy thử trong KnowPath.

| Tiêu chí | ZeroTTS | VieNeu-TTS v3 Turbo | KorvaTTS |
|---|---|---|---|
| Giấy phép mã và trọng số | MIT [S26] | Apache-2.0, giữ nguyên thông báo giấy phép và ghi nguồn [S27] | Apache-2.0 [S28] |
| Dùng thương mại | Được, theo MIT | Được, theo Apache-2.0 | Được, theo Apache-2.0 |
| Mốc thời gian từng từ | **Không nêu** | **Không nêu** | **Không nêu** |
| Giọng tiếng Việt có sẵn | 8 giọng | 23 hoặc 25 giọng, hai trang ghi khác nhau, chia theo Bắc, Trung, Nam | 10 giọng |
| Nhân bản giọng | Có, từ 3–30 giây | Có, từ 3–8 giây | Có trong kế hoạch, chưa có trong bản phát hành |
| Chạy bằng | CPU, không cần GPU | CPU hoặc GPU | CPU, GPU tùy chọn |
| Kích thước | 202 triệu tham số | 0,1 tỷ tham số | Không nêu |
| Tốc độ trên CPU | RTF 0,5, tức khoảng 2 lần thời gian thực | RTF khoảng 0,5 | "Dưới 1", không có số |
| Điều chỉnh tốc độ đọc | **Không nêu** | **Không nêu** cho bản này | Có, từ 0,5 đến 2,0 |
| Định dạng đầu ra | 48 kHz, lưu WAV | 48 kHz | 44,1 kHz WAV |
| Độ dài văn bản | Phải chia đoạn, mô hình luyện trên câu ngắn | Không nêu, tự chia khi dài | Không nêu |
| So sánh với Azure | Không có. Chỉ so với XTTS-v2 và viXTTS, do chính dự án chạy | Không có | Không có |
| Độ trưởng thành | Phát hành 19/08/2026, 376 sao GitHub | Bản 3.9.2 ngày 26/12/2026, 4,1 nghìn sao, hơn 3,3 triệu lượt tải tháng qua, phân loại Beta | Bản 0.1.3 ngày 01/09/2026, mới bắt đầu |

Với tốc độ 0,5, video 10 slide ở spike có 182,5 s lời đọc, phép tính ước lượng: 182,5 × 0,5 ≈ 91 s cho bước giọng đọc, nếu chạy một luồng và máy tương đương máy của dự án. Con số này nằm trong giới hạn 5 phút, nhưng lớn hơn nhiều so với 4,79 s của edge-tts khi dịch vụ ổn định ở spike. **Mô phỏng — chưa kiểm chứng thực nghiệm.**

#### 4c. Hệ quả cho phụ đề và tốc độ đọc

Phụ đề hiện cần thời điểm từng từ. Nếu chọn model mã nguồn mở thì phải bù thiếu hụt bằng một trong ba cách:

| Cách bù | Cách làm | Ưu | Nhược |
|---|---|---|---|
| 1. Đọc từng câu riêng | Tách lời thoại thành câu, tạo âm thanh từng câu, đo thời lượng từng file rồi cộng dồn | Không cần thêm model, mốc theo câu khá sát | Câu nối kém tự nhiên hơn, mất mốc từng từ nên dòng phụ đề dài phải ngắt theo độ dài chữ |
| 2. Căn lại bằng WhisperX | Nhận dạng âm thanh rồi căn theo âm vị [S22] | Có mốc từng từ | Thêm một model, thêm thời gian chạy |
| 3. Chia theo độ dài chữ | Đường dự phòng hiện có trong code | Không tốn thêm gì | Lệch trong câu dài |

Tốc độ đọc 0,9 / 1 / 1,1 là yêu cầu đã chốt cho video. Azure nhận tốc độ qua SSML và code hiện tại đã truyền vào. ZeroTTS và VieNeu-TTS v3 Turbo không nêu tham số tốc độ, nên có thể phải đổi tốc độ bằng cách xử lý âm thanh sau, chưa kiểm chứng.

#### 4d. Đánh giá và lựa chọn

| Tiêu chí | Azure AI Speech | ZeroTTS | VieNeu-TTS v3 Turbo |
|---|---|---|---|
| Tài liệu xác nhận mốc từng từ | **Có** | Không | Không |
| Tài liệu xác nhận tốc độ đọc | Qua SSML, code hiện tại đã dùng | Không | Không |
| Chi phí | Miễn phí đến 0,5 triệu ký tự mỗi tháng, sau đó chưa xác minh | Không tính theo ký tự, phải có máy chạy. Chưa tính | Như ZeroTTS |
| Dữ liệu rời khỏi hệ thống | Có | Không | Không |
| Vận hành | Gọi dịch vụ ngoài | Thêm model vào worker, tăng kích thước image | Như ZeroTTS |
| Đã nghe thử giọng | Chưa | Chưa | Chưa |

**Đề xuất 📝, chờ Nguyên đồng ý ⏳ N2:**
1. **Production dùng Azure AI Speech**, vì là phương án duy nhất có tài liệu xác nhận cả mốc từng từ lẫn điều chỉnh tốc độ.
2. **Thiết kế `speak` để thay được nhà cung cấp**, trả `words` rỗng khi dịch vụ không có mốc. Code phụ đề hiện đã xử lý trường hợp này.
3. **Thử ZeroTTS hoặc VieNeu-TTS v3 Turbo như một provider thử nghiệm** khi có thời gian, sau khi nghe thử giọng và kiểm tra cách bù mốc thời gian (4c).
4. **Chưa kết luận chất lượng giọng.** Tài liệu của các dự án chỉ nêu giấy phép và tốc độ, không nêu chất lượng so với Azure.

Muốn thêm model nào vào worker thì cần thêm thư viện mới. Theo quy tắc của nhóm, việc này phải được hỏi và chốt trước khi viết code.

**Môi trường phát triển** vẫn dùng edge-tts, một client không chính thức gọi dịch vụ đọc của Microsoft Edge và không cần khóa [S20]. Ở spike, client này lỗi theo đợt nên không dùng cho production.

**Phương án dự phòng.** Đổi sang Google Chirp 3 HD nếu không được dùng Azure, hoặc Piper nếu nội dung không được gửi ra ngoài.

### 5. Đồng bộ phụ đề

**Nguyên lý.** Phụ đề WebVTT gồm nhiều đoạn, mỗi đoạn có thời điểm bắt đầu và kết thúc [S21]. Giọng đọc (TTS) chỉ cho biết mỗi từ được đọc lúc nào *trong slide*, nên muốn có thời điểm *trong video* thì cộng thêm tổng thời lượng các slide trước. Ví dụ slide 1 dài 12,0 giây và lời thoại slide 2 dài 15,8 giây thì slide 3 bắt đầu ở giây 27,8. Nếu TTS không trả về mốc từng từ thì dự phòng là chia thời lượng theo số ký tự, cách này dễ làm nhưng lệch ở câu dài.

> thời điểm trong video = tổng thời lượng các slide trước + thời điểm trong slide

Sau đó gộp từ thành dòng, ngắt khi dòng vượt 42 ký tự, dài quá 5 giây, hoặc gặp dấu câu và dòng đã có ít nhất 15 ký tự.

| Tiêu chí | Mốc từ TTS | WhisperX | Chia theo độ dài chữ |
|---|---|---|---|
| Cách làm | TTS biết sẵn lúc đọc từng từ | Nhận dạng lại âm thanh rồi căn theo âm vị [S22] | Chia thời lượng theo số ký tự |
| Bước xử lý thêm | Không | Chạy thêm mô hình nhận dạng | Không |
| Rủi ro | Phụ thuộc nhà cung cấp | Có thể nhận dạng sai chữ, dù đã có sẵn lời thoại đúng | Lệch trong câu dài |

Whisper gốc không cho sẵn mốc từng từ và mốc theo câu dễ lệch, theo bài báo WhisperX [S22]. **Dự phòng** là chia theo độ dài chữ, dùng khi TTS không trả mốc từ. Nếu dùng model mã nguồn mở thì xem thêm mục 4c.

### 6. Ghép video

**Nguyên lý.** Mỗi slide là một đoạn gồm một ảnh và một file âm thanh, thời lượng ảnh đặt bằng đúng thời lượng âm thanh của slide đó, rồi nối các đoạn lại thành video. Thời lượng âm thanh phải đo từ file thật, không ước lượng theo số ký tự, vì sai số nhỏ ở mỗi slide sẽ cộng dồn và vượt giới hạn 0,5 giây. Nếu ảnh và âm thanh trong một đoạn dài khác nhau thì bộ lọc nối của FFmpeg lấy luồng dài hơn và chèn khoảng lặng, làm các slide sau lệch so với lời thoại [S23]. Vì vậy đặt thời lượng ảnh theo âm thanh từ đầu là cách tránh lệch đơn giản nhất.

| Tiêu chí | FFmpeg CLI | MoviePy | Remotion |
|---|---|---|---|
| Tốc độ | 12,49 s cho 10 slide, đo ở spike | Tài liệu dự án nêu chậm hơn dùng FFmpeg trực tiếp [S24] | Chưa thử |
| Phụ thuộc thêm | Không | Thư viện Python | Node.js và Chrome [S25] |
| Giấy phép | Tùy bản build, cần kiểm tra bản dùng khi triển khai | MIT | Miễn phí cho cá nhân và công ty tới 3 người, trên mức đó phải mua [S25] |
| Phù hợp | Ảnh tĩnh và giọng đọc | Chỉnh sửa bằng Python | Hiệu ứng chuyển động |

**Dự phòng.** MoviePy, vì cùng Python và không cần Node.js.

### Tác động tổng hợp

| Lựa chọn | Quyền riêng tư | Chất lượng | Chi phí | Thời gian render |
|---|---|---|---|---|
| JWT, refresh token trong cookie HttpOnly | Giảm nguy cơ lộ token qua XSS | Ít phải đăng nhập lại | Không đáng kể | Không ảnh hưởng |
| RBAC, đọc vai trò từ database | Thu hồi có hiệu lực ngay | Không ảnh hưởng | Một truy vấn mỗi request | Không ảnh hưởng |
| python-pptx | Xử lý nội bộ | Sửa được, bố cục đơn giản | Miễn phí | 0,27 s, 10 slide |
| Azure AI Speech | Lời thoại rời khỏi hệ thống | Chưa nghe thử trong dự án | Miễn phí tới 0,5 triệu ký tự mỗi tháng | Chưa đo. edge-tts mất 4,79 s, 10 slide |
| ZeroTTS hoặc VieNeu-TTS | Chạy trong hệ thống | Chưa nghe thử, chưa có so sánh với Azure | Cần máy chạy, chưa tính | Ước tính khoảng 91 s cho 10 slide, theo số của dự án |
| Mốc từ TTS | Không gửi thêm dữ liệu | Khớp giọng đọc | Không thêm | Không thêm bước |
| FFmpeg | Xử lý nội bộ | H.264, lệch tối đa 0,032 s | Miễn phí | 12,49 s, 10 slide |

Tổng thời gian đo ở spike là 19,68 s cho 10 slide, chưa gồm thời gian LLM viết nội dung. Deck này lặp lại 3 slide mẫu nên chưa đại diện cho nội dung thật.

### Tích hợp với kiến trúc

- **core** kiểm quyền, khóa phiên bản Wiki, tạo job, lưu kết quả và cấp link tải.
- **RabbitMQ** chuyển `job.generation.*` sang worker và `event.*` về core.
- **Worker** gọi LLM và TTS, tạo file rồi lưu vào S3. Worker không nối PostgreSQL và không gọi ngược core.
- **web** hiển thị trạng thái và phát video kèm phụ đề.

### Rủi ro và phương án dự phòng

| Rủi ro | Cách xử lý |
|---|---|
| LLM bịa trích dẫn | So câu trích với nội dung trang. Không khớp thì viết lại, vẫn sai thì job FAILED |
| TTS lỗi theo đợt | Lỗi tạm thời thì thử lại, giãn thời gian chờ, hết lượt thì job FAILED và người dùng chạy lại được. Sai key hoặc sai model thì FAILED ngay ✅ N1 |
| Link tải bị chia sẻ | Link sống 5 phút, core kiểm quyền mỗi lần cấp |
| Không được dùng Azure | Chuyển sang nhà cung cấp khác qua cùng một interface TTS |

### Dữ liệu, chỉ số và cách đánh giá

| Chỉ số | Mục tiêu | Dữ liệu và cách đo | Hiện trạng |
|---|---|---|---|
| Trích dẫn đúng nguồn | ≥ 85% | Chọn deck từ nhiều trang Wiki, hai người chấm từng trích dẫn | Chưa đo. So khớp chữ chỉ chứng minh câu có trong trang, không chứng minh nó hỗ trợ đúng ý của slide |
| Lệch hình và tiếng | ≤ 0,5 s mỗi slide | So mốc chuyển cảnh với tổng thời lượng âm thanh | 0,032 s, đo ở spike |
| Thời gian render | ≤ 5 phút, 10 slide | Đo từ lúc worker nhận job tới lúc lưu xong | 19,68 s ở spike, chưa gồm lưu S3 |
| Chữ không tràn | 0 slide lỗi | Mở PPTX bằng PowerPoint, dùng tiêu đề và ý dài tối đa | Mới kiểm 3 slide mẫu |
| Truy cập trái quyền | 0 trường hợp | Thử từng vai trò, người ngoài và người vừa bị gỡ với từng hành động | Kế hoạch kiểm thử |

### Nguồn và câu hỏi mở

Truy cập ngày 24/12/2026, riêng S26 đến S28 ngày 28/12/2026.

| Mã | Nguồn | Nhận định được hỗ trợ |
|---|---|---|
| S1 | [RFC 7519, mục 4.1.4](https://www.rfc-editor.org/rfc/rfc7519#section-4.1.4) | Không chấp nhận JWT từ thời điểm `exp` |
| S2 | [RFC 9700, mục 4.14.2](https://www.rfc-editor.org/rfc/rfc9700#section-4.14.2) | Xoay vòng refresh token và phát hiện dùng lại |
| S3 | [OWASP Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) | Phải hủy phiên phía máy chủ khi đăng xuất. Cookie cần HttpOnly, Secure, SameSite |
| S4 | [OWASP JSON Web Token](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html) | Phiên không trạng thái khó thu hồi. Web truyền thống nên ưu tiên phiên phía máy chủ |
| S5 | [OWASP HTML5 Security](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html#local-storage) | Không lưu mã phiên trong `localStorage` |
| S6 | [OWASP Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) | Từ chối mặc định, kiểm quyền mọi request, ưu tiên ABAC và ReBAC |
| S7 | [NIST RBAC](https://csrc.nist.gov/projects/role-based-access-control) | Định nghĩa vai trò và quyền. Trang đã lưu trữ |
| S8 | [AWS S3 presigned URL](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html) | Ai có link đều dùng được. Lượt tải đang chạy vẫn tiếp tục khi link hết hạn |
| S9 | [python-pptx, notes](https://python-pptx.readthedocs.io/en/latest/user/notes.html) | Tạo ghi chú người nói |
| S10 | [PptxGenJS, speaker notes](https://gitbrent.github.io/PptxGenJS/docs/speaker-notes.html) | Có hỗ trợ ghi chú |
| S11 | [Marp CLI](https://github.com/marp-team/marp-cli) | PPTX mặc định dùng ảnh dựng sẵn. Chế độ sửa được còn thử nghiệm |
| S12 | [Azure, ngôn ngữ hỗ trợ](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts) | Giọng vi-VN HoaiMyNeural và NamMinhNeural, kiểm lại trên trang gốc ngày 28/12/2026 |
| S13 | [Azure, tổng hợp giọng nói](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-speech-synthesis) | WordBoundary báo thời điểm bắt đầu của từng từ so với đầu âm thanh. Độ dài từng từ chỉ thấy trong mã mẫu, không có trong bảng mô tả |
| S14 | [Azure, bảng giá](https://azure.microsoft.com/en-us/pricing/details/speech/) | Miễn phí 0,5 triệu ký tự mỗi tháng |
| S15 | [Google Chirp 3 HD](https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd) | Hỗ trợ vi-VN |
| S16 | [Google, bảng giá](https://cloud.google.com/text-to-speech/pricing) | 30 USD mỗi triệu ký tự, miễn phí 1 triệu ký tự |
| S17 | [Amazon Polly, ngôn ngữ](https://docs.aws.amazon.com/polly/latest/dg/supported-languages.html) | Danh sách không có tiếng Việt |
| S18 | [Piper](https://github.com/OHF-Voice/piper1-gpl), [giọng tiếng Việt](https://huggingface.co/rhasspy/piper-voices/tree/main/vi) | Chạy cục bộ, GPL-3.0, có vi_VN |
| S19 | [Azure, dữ liệu và quyền riêng tư](https://learn.microsoft.com/en-us/legal/cognitive-services/speech-service/text-to-speech/data-privacy-security) | Không lưu văn bản khi tổng hợp thời gian thực |
| S20 | [edge-tts](https://github.com/rany2/edge-tts) | Dùng dịch vụ của Microsoft Edge, không cần khóa |
| S21 | [W3C WebVTT](https://www.w3.org/TR/webvtt1/) | Mỗi cue có thời điểm bắt đầu và kết thúc |
| S22 | [WhisperX, arXiv 2303.00747](https://arxiv.org/abs/2303.00747) | Whisper không có sẵn mốc từng từ, cần căn âm vị |
| S23 | [FFmpeg, concat](https://ffmpeg.org/ffmpeg-filters.html#concat-filter) | Cách nối các đoạn hình và tiếng |
| S24 | [MoviePy](https://github.com/Zulko/moviepy) | Chậm hơn dùng FFmpeg trực tiếp |
| S25 | [Remotion SSR](https://www.remotion.dev/docs/ssr), [giấy phép](https://www.remotion.dev/docs/license/pricing.md) | Cần Node.js và Chrome, giới hạn miễn phí |
| S26 | [ZeroTTS, GitHub](https://github.com/zeroweight-ai/ZeroTTS), [Hugging Face](https://huggingface.co/zeroweight-ai/ZeroTTS), [bài giới thiệu](https://zeroweight.ai/blog/zero-tts) | Giấy phép MIT, 8 giọng, CPU, RTF 0,5 do dự án đo, không nêu mốc từng từ |
| S27 | [VieNeu-TTS, GitHub](https://github.com/pnnbao97/VieNeu-TTS), [v3 Turbo trên Hugging Face](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo), [PyPI](https://pypi.org/project/vieneu/) | Giấy phép Apache-2.0, giọng chia theo vùng, RTF khoảng 0,5 do dự án đo, không nêu mốc từng từ |
| S28 | [KorvaTTS, PyPI](https://pypi.org/project/korvatts/) | Apache-2.0, 10 giọng, có tham số tốc độ, không nêu mốc từng từ |

| Câu hỏi cần chốt | Người trả lời | Hạn |
|---|---|---|
| ⚠️ N2: Azure cho production và model mã nguồn mở là provider thử nghiệm. Cách thêm `speak` vào Gateway | Nguyên | 29/12/2026 |
| Hạn mức của job chạy lại sau khi đổi người yêu cầu (J2, Chi thay An): tính lại hay giữ lượt 1 cho An | Nguyên | Trước khi chốt LLD |
| Nghe thử giọng ZeroTTS và VieNeu-TTS, giá Azure sau mức miễn phí, giấy phép Piper và bản build FFmpeg | Tuấn | Trước khi chốt LLD |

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
| N2: model đọc tiếng Việt | Tuấn: Azure AI Speech cho production, vì có tài liệu xác nhận mốc từng từ và tốc độ | Nguyên: so sánh thêm model mã nguồn mở rồi mới chốt | Nguyên, Tuấn | 29/12/2026 | ⏳ Đã có so sánh ở [phần B mục 4](#4-giọng-đọc-tts). [Đã gửi Nguyên](https://bro73.atlassian.net/browse/SCRUM-317?focusedCommentId=10210) 28/12/2026, chờ trả lời |

### Phần B — Mô phỏng thủ công

**Mô phỏng — chưa kiểm chứng thực nghiệm.** Dữ liệu người dùng, nội dung trang, thời lượng và mốc giờ đều là giả định. Dùng lại dữ liệu mẫu của [phần A](#dữ-liệu-mẫu-dùng-xuyên-suốt).

#### Bảng quyền của hai thành viên

| Hành động trong WS1 | An, EDITOR | Bình, VIEWER |
|---|---|---|
| Đọc trang P1 | Cho phép | Cho phép |
| Tạo slide từ P1 | Cho phép | 403 |
| Tạo video từ D1 | Cho phép | 403 |
| Tải slide, video | Cho phép | Cho phép |
| Tải video sau khi bị gỡ khỏi WS1 | 403 | 403 |

#### Tài liệu đầu vào

Trang P1 phiên bản 3, "Bắt tay ba bước TCP":

> Bên gửi mở kết nối bằng gói **SYN**. Bên nhận trả lời bằng gói **SYN-ACK**. Bên gửi xác nhận bằng gói ACK, sau đó hai bên truyền dữ liệu.

#### Từ tài liệu đến video

| Bước | Đầu vào cụ thể | Quy tắc hoặc phép tính | Đầu ra dự kiến | Giải thích |
|---|---|---|---|---|
| 1. Kiểm quyền | An và Bình cùng yêu cầu tạo slide từ P1 | Vai trò phải là OWNER, ADMIN hoặc EDITOR | An được tạo J1, Bình nhận 403 | Từ chối trước khi tạo job nên không tốn chi phí LLM |
| 2. Khóa phiên bản | P1 đang ở phiên bản 3 | Lưu cặp trang và phiên bản vào job | P1, phiên bản 3 | P1 lên phiên bản 4 thì slide vẫn theo bản 3 ✅ H1 |
| 3. Outline | Nội dung P1, 8 slide | Mỗi slide một ý chính | 1. Giới thiệu. 2. Ba bước bắt tay. 3. Khi mất gói. 4–8. Các ý còn lại | Theo dõi tiếp slide 2 |
| 4. Slide 2 | Ý "Ba bước bắt tay" | Tiêu đề ≤ 60 ký tự, ≤ 6 ý, mỗi ý ≤ 90 ký tự | Xem nội dung slide bên dưới | Đủ ngắn để không tràn khung |
| 5. Kiểm trích dẫn | "Bên nhận trả lời bằng gói SYN-ACK" | Bỏ định dạng, đưa về chữ thường, dài ≥ 20 ký tự và có trong P1 | 33 ký tự, tìm thấy: hợp lệ | Dấu in đậm trong P1 không làm sai kết quả |
| 6. Lời thoại | 166 ký tự | Tốc độ ở spike: 273 ký tự ÷ 18,25 s ≈ 15 ký tự/s. 166 ÷ 15 ≈ 11,1 | Dài 11,1 s | Khi chạy thật, đo từ file âm thanh |
| 7. Mốc thời gian | Slide 1 dài 12,0 s | 12,0 + 11,1 = 23,1 | Slide 2 từ 12,0 s đến 23,1 s | Slide 3 bắt đầu tại 23,1 s |
| 8. Tải file | Bình xin link MP4 | Bình còn là thành viên WS1 | Link sống 5 phút | VIEWER được tải, không được tạo |

**Nội dung slide 2**

| Phần | Nội dung |
|---|---|
| Tiêu đề | Ba bước bắt tay TCP |
| Các ý | SYN: bên gửi mở kết nối · SYN-ACK: bên nhận trả lời · ACK: bên gửi xác nhận |
| Trích dẫn | "Bên nhận trả lời bằng gói SYN-ACK", P1, phiên bản 3 |
| Lời thoại | Để mở kết nối, bên gửi phát gói SYN. Bên nhận trả lời bằng gói SYN-ACK. Cuối cùng, bên gửi xác nhận bằng gói ACK. Sau ba bước này, hai bên mới bắt đầu truyền dữ liệu. |

**Phụ đề slide 2.** Ở đây chưa có âm thanh thật, nên thời lượng 11,1 s được chia theo số ký tự của từng đoạn cộng một dấu cách ngăn cách, là đường dự phòng ở mục 5.

| Bắt đầu | Kết thúc | Phụ đề |
|---|---|---|
| 00:12,000 | 00:14,459 | Để mở kết nối, bên gửi phát gói SYN. |
| 00:14,459 | 00:16,786 | Bên nhận trả lời bằng gói SYN-ACK. |
| 00:16,786 | 00:19,577 | Cuối cùng, bên gửi xác nhận bằng gói ACK. |
| 00:19,577 | 00:20,707 | Sau ba bước này, |
| 00:20,707 | 00:23,100 | hai bên mới bắt đầu truyền dữ liệu. |

#### Thay đổi đầu vào

| Thay đổi | Quy tắc hoặc phép tính | Kết quả | Giải thích |
|---|---|---|---|
| Thêm vào lời thoại: "Nếu gói SYN-ACK bị mất, bên gửi chờ hết thời gian rồi gửi lại gói SYN." | 237 ký tự ÷ 15 = 15,8 s. 12,0 + 15,8 = 27,8 | Slide 3 bắt đầu tại 27,8 s, muộn hơn 4,7 s | Hình giữ lâu hơn, phụ đề các slide sau dời theo. Không cần đọc nhanh hơn |
| Nếu cố định mỗi slide 10 s, thay vì theo lời thoại | Hình slide 3 hiện tại 20,0 s, lời slide 3 bắt đầu tại 23,1 s | Lệch 3,1 s, vượt mức 0,5 s | Sai lệch cộng dồn, nên không chọn cách này |
| Trích dẫn thành "Bên nhận từ chối bằng gói SYN-ACK" | Đủ 20 ký tự nhưng không có trong P1 | Bị loại, slide phải viết lại | Câu nghe hợp lý vẫn bị chặn nếu nguồn không có |

#### Thử thu hồi quyền trước khi tải video

An đăng nhập lúc 09:55, nên access token hết hạn lúc 10:10.

| Giờ | Sự kiện | Kiểm tra | Kết quả |
|---|---|---|---|
| 10:00 | An tạo video từ D1 | An là EDITOR | Tạo J2 |
| 10:01 | An xin link PPTX của D1 | An là thành viên | Link sống đến 10:06 |
| 10:02 | Chi gỡ An khỏi WS1 | Chi là OWNER | Xóa An khỏi danh sách thành viên |
| 10:03 | J2 xong | Không kiểm quyền người tạo | MP4 lưu trong WS1 |
| 10:04 | An xin link MP4 | Token còn hạn, nhưng An không còn là thành viên | **403** |
| 10:04 | Bình xin link MP4 | Bình là VIEWER | Nhận link |
| 10:05 | An mở lại link PPTX lấy lúc 10:01 | S3 chỉ kiểm chữ ký và hạn của link | **Vẫn tải được** |
| 10:07 | An mở lại link đó | Link đã hết hạn | S3 từ chối |

**So sánh hai phương án.** Nếu vai trò nằm trong JWT, An vẫn được coi là EDITOR đến 10:10, tức thêm 8 phút sau khi bị gỡ. Đọc vai trò từ database thì An mất quyền ngay ở request tiếp theo.

**Rủi ro còn lại.** Link đã cấp dùng được tối đa 5 phút, và lượt tải đã bắt đầu có thể chạy tới khi xong [S8]. Rút ngắn hạn link giảm rủi ro nhưng dễ làm hỏng lượt tải phải nối lại khi mạng yếu.

## Bảo vệ cuối sprint

**Hải Đăng (reviewer B) chấm toàn bộ 100 điểm** theo [quy trình bảo vệ](00-mau.md#bảo-vệ-cuối-sprint). Minh (reviewer A) duyệt phần A và để lại nhận xét trên PR để Hải Đăng đối chiếu.

### Câu hỏi gợi ý

1. **Khi nào chọn phiên lưu phía máy chủ hoặc token JWT?**
   Chọn phiên phía máy chủ khi chỉ có một ứng dụng web và cần thu hồi ngay. Chọn JWT khi nhiều client hoặc service cần tự xác minh danh tính. KnowPath kết hợp: access token là JWT 15 phút, refresh token lưu phía máy chủ để thu hồi.
2. **Ở bước nào cần kiểm tra quyền để ngăn truy cập chéo workspace?**
   Ở mọi request vào core, trước khi đọc dữ liệu hoặc tạo job, và lần nữa khi cấp link tải. Truy vấn phải lọc theo `workspace_id`, vì mã tài liệu hợp lệ chưa chắc thuộc workspace người dùng được phép.
3. **Nếu lời thoại dài hơn thời lượng slide, bạn điều chỉnh âm thanh, hình và phụ đề thế nào?**
   Giữ nguyên âm thanh, kéo dài hình bằng thời lượng âm thanh, rồi dời mốc các slide sau. Trong mô phỏng, lời thoại từ 11,1 s lên 15,8 s làm slide 3 lùi 4,7 s.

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
