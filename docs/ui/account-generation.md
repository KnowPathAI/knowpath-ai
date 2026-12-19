# Luồng người dùng: Tài khoản, Workspace, Slide và Video

| Thông tin        | Nội dung                                                         |
| ---------------- | ---------------------------------------------------------------- |
| Task             | [KPA S13e: mock UI] https://bro73.atlassian.net/browse/SCRUM-311 |
| Người làm docs   | Nguyễn Hữu Minh Tuấn                                             |
| Người review     | Hải Đăng, Từ Phúc Nguyên                                         |
| Version hiện tại | 2                                                                |

| Version | Ngày       | Người làm docs       | Thay đổi                                                                                 |
| ------- | ---------- | -------------------- | ---------------------------------------------------------------------------------------- |
| 1       | 2026-12-17 | Nguyễn Hữu Minh Tuấn | Bản đầu: sáu nhóm màn hình, trạng thái, cách xem từng trạng thái                         |
| 2       | 2026-12-19 | Nguyễn Hữu Minh Tuấn | Theo review PR #33: bỏ Wiki công khai, Workspace thành Settings hai tab, Studio dựng lại |

Mock UI chạy hoàn toàn bằng dữ liệu giả trong `apps/web/src/mocks/account-generation.ts`, chưa gọi API. Mọi màn hình dùng component của bộ UI kit ([design-system.md](design-system.md)); component mới nằm ở `components/shared/` và có ví dụ ở `/design`.

## 1. Luồng chính: đăng ký → tạo workspace → tạo slide

| Bước | Màn hình (route)                  | Người dùng làm                                                            | Kết quả                                   |
| ---- | --------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------- |
| 1    | Đăng ký (`/register`)             | Nhập tên, email, mật khẩu, đồng ý điều khoản. Hoặc "Continue with Google" | Gửi mã OTP tới email                      |
| 2    | Nhập mã OTP (`/register`, bước 2) | Nhập mã 6 số (hết hạn sau 5 phút)                                         | Xác minh email, chuyển sang tạo workspace |
| 3    | Tạo workspace (`/workspace/new`)  | Nhập tên và mô tả                                                         | Chuyển sang Studio                        |
| 4    | Chọn trang wiki (`/studio`)       | Chọn tối đa 6 trang, số slide (8 đến 20), ngôn ngữ                        | Bắt đầu tạo deck                          |
| 5    | Đang tạo (`/studio`, bước 2)      | Chờ. Có thể hủy                                                           | Tự chuyển sang xem deck khi xong          |
| 6    | Xem và xuất (`/studio`, bước 3)   | Duyệt từng slide, xem ghi chú và nguồn, bấm Export (PPTX, PDF)            | Tải file. Có nút "Make a video"           |

## 2. Các màn hình

### 2.1 Đăng nhập và đăng ký (`/login`, `/register`)

| Thành phần  | Quy tắc                                                                                                          |
| ----------- | ---------------------------------------------------------------------------------------------------------------- |
| Đăng nhập   | Dùng `LoginForm` chung. Thông báo trạng thái hiện phía trên form: phiên hết hạn, sai thông tin, bị khóa tạm thời |
| Đăng ký     | Form `react-hook-form` + `zod`. Lỗi từng ô hiện dưới ô nhập. Email đã tồn tại báo lỗi ở ô email                  |
| OTP         | `OtpInput` 6 ô. Gõ tự nhảy ô, dán cả mã, Backspace lùi. Đếm ngược hết hạn (5:00), gửi lại sau 30 giây            |
| OTP sai     | Báo "còn N lần thử". Sai 3 lần thì khóa nhập, bắt buộc gửi mã mới                                                |
| OTP hết hạn | Một cảnh báo "Code expired" (không lặp lỗi), nút Verify tắt, nút Resend bật                                      |

### 2.2 Workspace (`/workspace/settings/general`, `/workspace/settings/members`, `/workspace/new`)

`/workspace` chuyển sang `/workspace/settings/general`. Trang Settings có hai tab General và Members.

| Thành phần       | Quy tắc                                                                                                    |
| ---------------- | ---------------------------------------------------------------------------------------------------------- |
| General          | Logo, tên, mô tả, nút Save. Delete workspace nằm cuối trang, có `ConfirmDialog`                            |
| Danh sách        | `MemberRow`: Owner (không đổi được), Editor/Viewer đổi vai trò bằng `Select`, nút gỡ                       |
| Mời              | Dialog nhập email và vai trò. Email đã có trong workspace báo lỗi. Lời mời treo hiện nhãn "Invite pending" |
| Gỡ thành viên    | `ConfirmDialog` (nút đỏ). Với lời mời treo thì là "Cancel invite"                                          |
| Phân quyền (F06) | Bảng "What each role can do" ở tab Members: Editor sửa wiki và tạo nội dung; Viewer chỉ đọc                |

### 2.3 Slide (`/studio`)

| Bước       | Quy tắc                                                                                                                                        |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Chọn trang | `ResourcePicker` (tìm kiếm, chọn tối đa 6). Mỗi deck có 8 đến 20 slide, mỗi slide có ghi chú và ít nhất một nguồn                              |
| Đang tạo   | Phần trăm lớn, dòng trạng thái, bốn bước ngang (`ProcessStatusBadge`), slide hiện dần, cột Activity                                            |
| Xem deck   | Slide lớn xếp dọc, ghi chú và nguồn ngay dưới mỗi slide. Cột ảnh thu nhỏ cuộn tới slide, co lại được. Nút Present toàn màn hình (mũi tên, Esc) |
| Xuất       | Dialog chọn PPTX, PDF, có tiến độ, rồi nút Download từng file                                                                                  |

### 2.4 Video (`/studio/video`)

| Bước     | Quy tắc                                                                                                                           |
| -------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Tạo      | Chọn deck, giọng đọc (HoaiMy, NamMinh, Jenny, Guy), tốc độ, chất lượng, bật/tắt phụ đề. Hiện ước lượng thời gian render           |
| Đang tạo | Cùng kiểu màn slide; khung tối có sóng âm, phụ đề từng câu, thanh 6 đoạn. TTS chậm thì hiện cảnh báo "Retrying narration"         |
| Phát lại | `VideoPlayer` (nút Play dưới tiêu đề, báo thời gian ra ngoài). Transcript sáng đúng dòng đang phát, bấm để tua. Tải MP4 và `.vtt` |

Studio có hai tab Slides và Video trên thanh trên cùng cố định, chỉ phần dưới cuộn.

## 3. Trạng thái loading, empty, error

Thêm `?state=` vào URL để xem từng trạng thái (chỉ dùng cho mock):

| Màn hình               | `?state=loading` | `?state=empty`                | `?state=error`             | Khác                                      |
| ---------------------- | ---------------- | ----------------------------- | -------------------------- | ----------------------------------------- |
| `/workspace`           | Skeleton         | "It's just you for now"       | Alert và nút Try again     |                                           |
| `/studio` (chọn trang) | Skeleton         | "No wiki pages to build from" | Lỗi trong `ResourcePicker` | `?state=job-failed` làm bước tạo deck lỗi |
| `/studio` (xuất)       |                  |                               |                            | `?state=export-failed` làm bước xuất lỗi  |
| `/studio/video`        | Skeleton         | "No decks to narrate yet"     | Alert và nút Try again     | `?state=job-failed` làm TTS lỗi           |

Các tham số hỗ trợ xem nhanh: `?step=review` (`/studio`), `?step=ready` (`/studio/video`), `?otp=expired` (`/register`), `?reason=expired|invalid|locked` (`/login`).

## 4. Dữ liệu giả có quy tắc riêng

| Giá trị                   | Hiệu ứng                            |
| ------------------------- | ----------------------------------- |
| Email `taken@example.com` | Đăng ký báo email đã tồn tại        |
| Mã OTP `000000`           | Luôn sai. Mọi mã 6 số khác đều đúng |
| Email trùng thành viên    | Mời báo "already in the workspace"  |
| Tên workspace `Personal`  | Tạo báo trùng tên                   |

## 5. Component mới

| Component     | File                                  | Dùng ở     |
| ------------- | ------------------------------------- | ---------- |
| `OtpInput`    | `components/shared/otp-input.tsx`     | Đăng ký    |
| `MemberRow`   | `components/shared/member-row.tsx`    | Workspace  |
| `SlideCanvas` | `features/generation/SlideCanvas.tsx` | Xem deck   |
| `VideoPlayer` | `components/shared/video-player.tsx`  | Phát video |

Ví dụ của chúng nằm ở `/design/workflows` (OtpInput, MemberRow) và `/design/files` (slide, video). Slide chỉ có một bộ vẽ là `SlideCanvas`.

## 6. Còn mở

| Việc                                                                                              | Điều kiện                       |
| ------------------------------------------------------------------------------------------------- | ------------------------------- |
| Nối API đăng ký, OTP, workspace, tạo deck, tạo video                                              | Sau khi LLD được duyệt          |
| `VideoPlayer` đang mô phỏng thời gian; thay bằng `<video>` khi có MP4 thật (đã hỗ trợ prop `src`) | Có file video từ worker         |
| Đăng nhập Google chưa nối OAuth                                                                   | Sau khi chọn nhà cung cấp OAuth |
| Giới hạn quota video theo workspace (`UsageMeter`)                                                | Khi chốt gói và hạn mức         |
