# SCRUM-311: Mock UI Đăng nhập, Workspace, Slide và Video

| Thông tin        | Nội dung                                                         |
| ---------------- | ---------------------------------------------------------------- |
| Task             | [KPA S13e: mock UI] https://bro73.atlassian.net/browse/SCRUM-311 |
| PR               | https://github.com/KnowPathAI/knowpath-ai/pull/33                |
| Người làm docs   | Nguyễn Hữu Minh Tuấn                                             |
| Người review     | Hải Đăng, Từ Phúc Nguyên                                         |
| Version hiện tại | 3                                                                |

| Version | Ngày       | Người làm docs       | Thay đổi                                                                                                                                                          |
| ------- | ---------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1       | 2026-12-17 | Nguyễn Hữu Minh Tuấn | Bản đầu                                                                                                                                                           |
| 2       | 2026-12-19 | Nguyễn Hữu Minh Tuấn | Theo review PR #33: bỏ Wiki công khai, Settings hai tab, Studio dựng lại, merge `dev`, số liệu kiểm tra mới                                                       |
| 3       | 2026-12-20 | Nguyễn Hữu Minh Tuấn | Theo review lần hai của Hải Đăng và rà soát độc lập: toolbar đến 768px, Present mở đúng slide, a11y của Present, VideoPlayer, OTP, Settings; số liệu kiểm tra mới |

## 1. Task làm gì

Dựng mock UI bấm được cho phần Tài khoản, Workspace, tạo Slide và tạo Video, bằng bộ UI kit của SCRUM-299, để nhóm xem luồng trước khi nối API.

## 2. Kết quả

| Route                   | Nội dung                                                                               |
| ----------------------- | -------------------------------------------------------------------------------------- |
| `/login`, `/register`   | Đăng nhập có thông báo trạng thái; đăng ký có OTP 6 số (hết hạn 5 phút) và Google      |
| `/workspace/settings/*` | Settings hai tab: General (logo, tên, mô tả, xóa) và Members (Editor, Viewer, mời, gỡ) |
| `/workspace/new`        | Tạo workspace                                                                          |
| `/studio`               | Chọn trang wiki, tạo deck, xem từng slide kèm ghi chú và nguồn, xuất PPTX và PDF       |
| `/studio/video`         | Chọn deck và giọng đọc, tiến độ render, phát lại, tải MP4 và phụ đề                    |

Luồng đăng ký → tạo workspace → tạo slide chạy liền mạch. Mỗi màn hình có loading, empty, error. Mô tả luồng và cách xem từng trạng thái: [docs/ui/account-generation.md](../ui/account-generation.md).

Tự kiểm tra: `cd apps/web && npm run dev`, mở `http://localhost:5173/register`.

AI hỗ trợ: Claude Code viết code, test và bản nháp tài liệu; người làm duyệt giao diện và chạy các lệnh ở mục 4.

## 3. Quyết định và đánh đổi

| Quyết định                                                                 | Phương án khác                     | Lý do chọn                                                          | Đánh đổi                                                  |
| -------------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------- |
| Mỗi tính năng là một route nhiều bước (chọn, tạo, xem) thay vì nhiều route | Mỗi bước một route                 | Không đụng `routes.tsx` chung; trạng thái giữa các bước nằm một chỗ | Tải lại trang quay về bước đầu (có `?step=` để xem nhanh) |
| Trạng thái mock chọn bằng `?state=` qua hook `useMockState`                | Nút bật tắt trong giao diện        | Người review gửi được link đúng trạng thái                          | Tham số chỉ có ở mock, phải bỏ khi nối API                |
| Tiến độ job giả bằng `useMockJob` và `jobSteps`                            | Hẹn giờ rời rạc trong từng trang   | Một nơi, cùng hành vi cho slide, xuất và video                      | Phải thay bằng SSE khi nối thật                           |
| `VideoPlayer` mô phỏng thời gian từ props; có `src` thì dùng `<video>`     | Chờ MP4 thật                       | Xem được phụ đề và điều khiển ngay                                  | Chưa kiểm tra phát media thật                             |
| Form dùng `react-hook-form` + `zod` (đăng ký, mời, tạo workspace)          | Tự kiểm tra như `LoginForm`        | Khớp `coding-rules.md` mục 5                                        | `LoginForm` dùng chung vẫn tự kiểm tra, chưa đổi          |
| `OtpInput` đặt ngoài `Field`, có `role="group"` và nhãn từng ô             | Một ô nhập 6 ký tự                 | Hiển thị rõ từng số; dán cả mã; đọc được bằng trình đọc màn hình    | Phải tự xử lý focus (đã có test)                          |
| Không sửa token, `components/ui/` và `app/router.tsx`                      | Thêm biến thể vào component có sẵn | Theo quy tắc song song của `mock-ui-ownership.md`                   | Một số bố cục dùng class thay vì prop                     |

## 4. Kiểm tra đã chạy

| Lệnh                                                                 | Kết quả                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npx tsc -b`                                                         | Không lỗi                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `npm run lint`                                                       | 0 lỗi; 2 cảnh báo `only-export-components` có sẵn (`button.tsx`, `auth-context.tsx`)                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `npx vitest run`                                                     | 20 file, 69 test qua (có test cho `OtpInput` và `VideoPlayer`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `npm run build`                                                      | Qua                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Quét trình duyệt (Playwright, chạy tay, không nằm trong repo)        | 37 màn và trạng thái, gồm cả các màn đang tạo và thất bại của slide và video, (đăng nhập, đăng ký, OTP, tạo workspace, Settings hai tab và các `?state=`, hộp thoại, Studio từng bước, Present, video, `/design/files`) ở 15 độ rộng từ 320 đến 1440px (sáng) và 4 độ rộng (tối): không tràn ngang, không nút nằm ngoài màn hình, không chữ nút bị cắt, không lỗi console. Chỉ còn một ghi chú ở `/design/files` 320px: ô `input` ẩn của `FileDropzone` nằm dưới icon, component không thuộc PR                                              |
| `npm run test:ui` (Playwright của repo, 5 kích thước, light và dark) | 161 qua, 64 bỏ qua có chủ đích (các test tự đổi cỡ cửa sổ hoặc không phụ thuộc kích thước chỉ chạy ở project desktop). Test mới ở `studio-review.spec.ts` và `studio-generate.spec.ts` (màn đang tạo và lỗi của video và slide ở cả cửa sổ thấp, retry giữ `deck`, mỗi bước mới bắt đầu ở đầu trang): toolbar ở 639 đến 900px, Play không bị phụ đề che, tương phản slide 8, rail thumbnail, Present mở đúng slide và Exit hiện trên cảm ứng, lỗi của General. Các test về bố cục và hit target đã được thử fail bằng lỗi cố ý trước khi tin |
| `prettier --check` trên file đổi trong PR                            | Qua                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Xem ảnh chụp bằng mắt                                                | Đã xem ảnh `/login`, `/register`, bước OTP, `/workspace/new`, Settings (General lỗi và Members), Studio kết quả ở 390, 640, 700, 768, 1366px (sáng và tối) và video. Chưa kiểm tra trên thiết bị thật                                                                                                                                                                                                                                                                                                                                        |

## 5. PR

https://github.com/KnowPathAI/knowpath-ai/pull/33 (một PR duy nhất cho task).

## 6. Còn mở

| Việc                                                                              | Điều kiện                     |
| --------------------------------------------------------------------------------- | ----------------------------- |
| Nối API đăng ký, OTP, workspace, deck, video; thay `useMockState` và `useMockJob` | LLD được duyệt                |
| Đăng nhập Google chưa nối OAuth                                                   | Chọn nhà cung cấp OAuth       |
| Đổi `LoginForm` dùng chung sang `react-hook-form` + `zod`                         | Người phụ trách UI dùng chung |
