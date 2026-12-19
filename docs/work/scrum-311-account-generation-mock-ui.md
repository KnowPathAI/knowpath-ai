# SCRUM-311: Mock UI Đăng nhập, Workspace, Slide và Video

| Thông tin        | Nội dung                                                         |
| ---------------- | ---------------------------------------------------------------- |
| Task             | [KPA S13e: mock UI] https://bro73.atlassian.net/browse/SCRUM-311 |
| PR               | https://github.com/KnowPathAI/knowpath-ai/pull/33                |
| Người làm docs   | Nguyễn Hữu Minh Tuấn                                             |
| Người review     | Hải Đăng, Từ Phúc Nguyên                                         |
| Version hiện tại | 2                                                                |

| Version | Ngày       | Người làm docs       | Thay đổi                                                                                                    |
| ------- | ---------- | -------------------- | ----------------------------------------------------------------------------------------------------------- |
| 1       | 2026-12-17 | Nguyễn Hữu Minh Tuấn | Bản đầu                                                                                                     |
| 2       | 2026-12-19 | Nguyễn Hữu Minh Tuấn | Theo review PR #33: bỏ Wiki công khai, Settings hai tab, Studio dựng lại, merge `dev`, số liệu kiểm tra mới |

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

| Lệnh                                                                 | Kết quả                                                                                                                                                                                                                                                |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npx tsc -b`                                                         | Không lỗi                                                                                                                                                                                                                                              |
| `npm run lint`                                                       | 0 lỗi; 2 cảnh báo `only-export-components` có sẵn                                                                                                                                                                                                      |
| `npx vitest run`                                                     | 19 file, 64 test qua (thêm 4 test cho `OtpInput`)                                                                                                                                                                                                      |
| `npm run build`                                                      | Qua                                                                                                                                                                                                                                                    |
| Trình duyệt headless (Playwright, agent chạy riêng)                  | Studio: tạo deck → xem → cuộn tới slide → Present (mũi tên, Esc); video: bấm dòng transcript thì tua; `?state=job-failed`; không lỗi console. Các màn đăng nhập, đăng ký, tạo workspace, Settings: **chưa xem bằng mắt, người làm cần kiểm tra**       |
| `npm run test:ui` (Playwright của repo, 5 kích thước, light và dark) | 80/80 qua sau khi merge `dev`. Lần đầu sau khi làm Settings có 4 test fail ở 320px và 390px (`/workspace/settings/*`): lưới `grid` cột `auto` làm trang rộng hơn màn hình. Đã sửa code bằng `grid-cols-[minmax(0,1fr)]` và `flex-wrap`, không sửa test |
| `prettier --check` trên file của task                                | Qua. 11 file có sẵn trong `apps/web` lệch format, không thuộc task này                                                                                                                                                                                 |

## 5. PR

https://github.com/KnowPathAI/knowpath-ai/pull/33 (một PR duy nhất cho task).

## 6. Còn mở

| Việc                                                                              | Điều kiện                     |
| --------------------------------------------------------------------------------- | ----------------------------- |
| Nối API đăng ký, OTP, workspace, deck, video; thay `useMockState` và `useMockJob` | LLD được duyệt                |
| Đăng nhập Google chưa nối OAuth                                                   | Chọn nhà cung cấp OAuth       |
| Đổi `LoginForm` dùng chung sang `react-hook-form` + `zod`                         | Người phụ trách UI dùng chung |
