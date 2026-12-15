| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-299: KPA S05 — Design system và app shell](https://bro73.atlassian.net/browse/SCRUM-299) |
| PR | [#12: Design system và app shell](https://github.com/KnowPathAI/knowpath-ai/pull/12) |
| Người làm docs | Hải Đăng |
| Người review | Hồng Minh Dương |
| Version hiện tại | 3 — chờ review trong PR #12 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-15 | Hải Đăng | Bộ giao diện chung, app shell, showcase và hướng dẫn sử dụng cho các mock UI |
| 2 | 2026-12-15 | Hải Đăng | Bổ sung link PR #12 vào `dev` và reviewer GitHub |
| 3 | 2026-12-15 | Hải Đăng | Bổ sung work doc vào PR #12 để review cùng source và hướng dẫn UI |

## 1. Task làm gì

Xây dựng bộ giao diện chung để các thành viên làm mock UI đồng nhất trên nền `apps/web` của S01, sử dụng React, TypeScript, Tailwind CSS và shadcn/ui. Các nhóm màn hình dùng chung token, component và app shell thay vì tự dựng style hoặc layout riêng.

## 2. Kết quả

Đối chiếu với output của task:

| Output yêu cầu | Kết quả trong source | Vị trí tham chiếu |
|---|---|---|
| Token Tailwind về màu, chữ, khoảng cách và theme sáng/tối | Token semantic dùng chung; font Geist local; typography và spacing chung; hỗ trợ light/dark/system | `apps/web/src/styles/tokens.css`, `src/index.css`, `src/app/providers/theme-provider.tsx` |
| Component dùng chung từ shadcn/ui | Button, Input, Textarea, Dialog, AlertDialog, Sheet, Table, Tabs, Select, Checkbox, RadioGroup, Switch, Card, Badge và các primitive liên quan; toast qua Sonner | `apps/web/src/components/ui/`, `src/app/providers/app-providers.tsx` |
| Form dùng chung | FormField hiển thị label/helper/error; EditDialog và FormExample dùng React Hook Form + Zod, kiểu dữ liệu suy ra từ schema | `apps/web/src/components/shared/form-field.tsx`, `edit-dialog.tsx`, `src/lib/form-schemas.ts`, `src/features/foundation/components/FormExample.tsx` |
| App shell: sidebar, topbar và routing | RootLayout ghép AppSidebar, AppTopbar, MobileNav và Outlet; cấu hình navigation tập trung, feature gắn vào nested routes | `apps/web/src/components/shared/`, `src/lib/navigation.ts`, `src/app/router.tsx` |
| Chuyển workspace dạng placeholder | WorkspaceSwitcher có workspace mẫu và đổi ngữ cảnh điều hướng; chưa tích hợp API workspace | `apps/web/src/components/shared/workspace-switcher.tsx` |
| Trang lỗi 403/404/500 | ErrorPage dùng chung theo mã lỗi; route tương ứng để kiểm tra giao diện | `apps/web/src/components/shared/error-page.tsx`, `src/app/router.tsx` |
| Trạng thái loading/empty/error | LoadingState, EmptyState, ErrorState và InlineAlert dùng lại ở các màn hình | `apps/web/src/components/shared/loading-state.tsx`, `empty-state.tsx`, `error-state.tsx`, `inline-alert.tsx` |
| Trang `/design` liệt kê component | Showcase token, typography, variant, trạng thái, overlay, table, tabs, toast và form mẫu | `apps/web/src/features/foundation/DesignSystemPage.tsx` |
| Hướng dẫn sử dụng UI | Tài liệu về import, props, ví dụ form, token và cách gắn feature vào shell | [docs/design/ui.md](../design/ui.md) |

Các đường dẫn `src/...` trong bảng tính từ `apps/web`. Mô tả task ghi `docs/ui.md`; tài liệu thực tế đặt tại `docs/design/ui.md` theo vị trí đã thống nhất, có link từ `docs/README.md` và `apps/web/README.md`.

Đối chiếu với tiêu chí nghiệm thu:

| Tiêu chí | Đáp ứng trong source / trạng thái xác nhận |
|---|---|
| Bản đầu có vào giữa tuần 1 để các thành viên dùng | Bộ UI, `/design` và hướng dẫn đã có trên nhánh làm việc; chưa có bằng chứng xác nhận mốc bàn giao giữa tuần 1 hoặc việc các thành viên đã bắt đầu sử dụng |
| Mock UI dùng chung bộ component, không tự dựng style riêng | Các màn hình mẫu dùng chung primitive trong `components/ui`, component ghép trong `components/shared` và token tập trung; cần reviewer đối chiếu khi các module S13 bổ sung màn hình |
| Dùng được từ màn hình 1366px trở lên và tablet | Shell có sidebar desktop thu gọn được, Sheet cho màn hình hẹp; SplitPane xếp dọc và bảng scroll ngang cục bộ; chưa kiểm tra trực tiếp trên trình duyệt trong phiên này |

AI hỗ trợ: Codex hỗ trợ xây dựng component dùng chung và soạn tài liệu; nội dung được rà qua source/diff và hook format/lint, chưa kiểm chứng runtime trong phiên này.

## 3. Quyết định và đánh đổi

| Quyết định | Phương án khác | Lý do chọn | Đánh đổi |
|---|---|---|---|
| Token semantic tập trung và Tailwind v4 CSS-first | Đặt màu/spacing riêng trong từng feature | Các mock UI dùng cùng bảng màu, typography và theme | Thay đổi token chung cần đối chiếu các màn hình đang sử dụng |
| Primitive shadcn/ui và component ghép riêng file | Tự dựng control hoặc sao chép component giữa các module | Dùng chung hành vi tương tác và API component; dễ tìm điểm import | Cần phân biệt primitive với component ghép khi mở rộng |
| Một app shell dùng Outlet và nested routes | Mỗi feature tự dựng sidebar/topbar | Giữ layout và điều hướng nhất quán giữa các nhóm màn hình | Feature phải gắn vào cấu trúc route và navigation chung |
| WorkspaceSwitcher dùng dữ liệu mẫu | Tích hợp quản lý workspace thật | Đủ phạm vi placeholder của S05 | Chưa xác nhận quyền hoặc dữ liệu workspace từ backend |
| React Hook Form + Zod cho form | Validation thủ công riêng cho từng form | Theo convention repository và tái sử dụng schema/field | Thêm dependency, cần kiểm tra validation khi tích hợp form mới |
| `/design` làm showcase tập trung | Chỉ hướng dẫn bằng tài liệu hoặc ví dụ rải rác | Thành viên có một nơi xem component và trạng thái trước khi dùng | Showcase cần cập nhật khi API component thay đổi |

## 4. Kiểm tra đã chạy

| Kiểm tra | Kết quả thực tế |
|---|---|
| Prettier và hook `web-format` | Các file đã commit qua kiểm tra format theo cấu hình repository |
| Hook `web-lint` | Không có lint error; còn 5 cảnh báo Fast Refresh tại auth context và các export của Button/Badge/Tabs/Sidebar |
| Rà source và diff | Đã đối chiếu token, component chung, shell, route `/design`, trang lỗi và vị trí hướng dẫn sử dụng với output S05 |

Chưa chạy build, typecheck, unit test hoặc browser smoke theo yêu cầu. Chưa xác nhận trực tiếp giao diện trên desktop 1366px và tablet; các tiêu chí cần kiểm chứng runtime vẫn chờ review.

## 5. PR

[PR #12: feat(web): add shared design system and app shell](https://github.com/KnowPathAI/knowpath-ai/pull/12).

- Nhánh nguồn: `dangnh/feat-design-system-app-shell`.
- Nhánh đích: `dev`.
- Đã request Hồng Minh Dương (`@mingsensei`) review trên GitHub.
- Mô tả PR theo template của repo; các mục test/CI chưa được xác nhận vẫn để chưa đánh dấu.

Work doc được bổ sung cùng source trong PR #12; nội dung đang chờ reviewer duyệt.

## 6. Còn mở

| Việc | Điều kiện hoàn tất |
|---|---|
| Kiểm chứng responsive | Review trên desktop từ 1366px và tablet; đối chiếu sidebar, topbar, bảng, dialog và form |
| Xác nhận khả năng dùng chung cho các mock UI | Các nhóm S13 dùng component/token/shell chung; bổ sung ví dụ hoặc điều chỉnh API khi có nhu cầu cụ thể |
| Xác nhận mốc bàn giao bản đầu | Đối chiếu lịch Sprint 0 và bằng chứng bàn giao cho nhóm |
| Hoàn tất kiểm tra kỹ thuật | Chạy typecheck/build và các kiểm tra được cho phép ở bước tiếp theo |
| Review và ghi nhận kết quả S05 | Hồng Minh Dương review source, hướng dẫn UI và work doc trong PR #12 |
