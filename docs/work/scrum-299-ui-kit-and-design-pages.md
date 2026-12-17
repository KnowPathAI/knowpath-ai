# SCRUM-299: Bộ UI kit dùng chung và trang /design

| Thông tin        | Nội dung                                                         |
| ---------------- | ---------------------------------------------------------------- |
| Task             | [KPA S05: UI chung] https://bro73.atlassian.net/browse/SCRUM-299 |
| PR               | https://github.com/KnowPathAI/knowpath-ai/pull/25; sửa review: https://github.com/KnowPathAI/knowpath-ai/pull/31 |
| Người làm docs   | Từ Phúc Nguyên; dangnh (sửa review) |
| Người review     | Hải Đăng                                                         |
| Version hiện tại | 2                                                                |

| Version | Ngày       | Người làm docs | Thay đổi |
| ------- | ---------- | -------------- | -------- |
| 1       | 2026-12-16 | Từ Phúc Nguyên | Bản đầu  |
| 2 | 2026-12-17 | dangnh | Sửa 7 nhận xét của 2 review PR #25 và bổ sung kiểm tra hiển thị responsive |

## 1. Task làm gì

Dựng một bộ component và token dùng chung cho `apps/web` để các task mock UI (SCRUM-307 đến SCRUM-311) ghép trang từ cùng một nguồn, kèm trang `/design` liệt kê những gì đã có.

## 2. Kết quả

Đợt sửa review tại commit gốc `877b8be`, nhánh `dangnh/fix-ui-kit-review` tạo từ `nguyentp/feat-ui-kit`:

| Nhận xét | Kết quả |
| --- | --- |
| `4944743410`: storage chặn làm trắng trang | Bọc cả getter, đọc và ghi; theme giữ trong bộ nhớ, fake Storage trong test để lệnh mặc định chạy trên Node 26 |
| `4944743452`: tablet bóp vùng chat/wiki | Sidebar thu gọn dưới 1280px; citation và Links dùng dialog có Escape/focus; composer xuống hàng các nhóm nút |
| `4944743460`: thiếu 403/500 | Thêm route `/403`, `/500`; đường dẫn không tồn tại vẫn là 404 |
| `4944743470`: thiếu shell workspace | Topbar dùng chung với Personal/Team; lựa chọn giữ khi đổi route trong shell |
| `4946918655`: tương phản dark mode | Chỉnh cặp primary/foreground/soft; đồng thời sửa muted/status light mode theo kết quả axe |
| `4946918673`: cột chart bị cắt | Tâm và nhãn nằm giữa từng slot, hỗ trợ dữ liệu 0, 1, 2, 7, 30 điểm |
| `4946918681`: nhãn form chưa nối control | Temperature và Reasoning effort có `htmlFor`/`id`; các ví dụ language/select và switch có tên truy cập |

Rà thêm giao diện: header/editor/catalog actions xuống hàng; Models, Settings, KeyValue xếp dọc khi hẹp; grid của design/scaffold không bị min-content đẩy rộng; input, WikiTree, API key row giữ trong khung; graph chuyển header, filter và legend thành các khối riêng khi canvas hẹp. Mỗi thay đổi có commit riêng, không squash lịch sử của nhánh sửa.

Ảnh kiểm tra tại 390×844: [Chat](../ui/review-evidence/chat-phone.png), [Models](../ui/review-evidence/models-phone.png), [Graph](../ui/review-evidence/graph-phone.png).

Không kiểm tra nghiệp vụ đăng nhập, nguồn, model, thanh toán hoặc API. Việc chọn workspace chỉ là trạng thái mẫu trong shell; 403/500 là trang mẫu trực tiếp, chưa nối xử lý lỗi backend.

| Phần                 | Nội dung                                                                                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `styles/tokens.css`  | Token màu, chữ, bo góc cho chế độ sáng và tối; component không viết hex                                                                                                                     |
| `components/ui`      | Phần tử nhỏ: Button, Input, Switch, Checkbox, Badge, Tabs, Table, Dialog, Select, Tooltip...                                                                                                |
| `components/charts`  | Biểu đồ SVG: Line, Bar, Sparkline, Donut                                                                                                                                                    |
| `components/shared`  | Component ghép dùng ở nhiều trang: PageHeader, EmptyState, ErrorState, KpiCard, SettingRow, WikiTree, MarkdownReader, CitationChip... Mỗi file một component                                |
| `/design`            | Sidebar riêng, tách khỏi app. Nhóm Basics (Colors, Buttons & forms, Navigation, Data display, Feedback) và Composed (Dashboard, KPA components, Form patterns). Demo không dùng router thật |
| App mock             | Chat có citation, Wiki, Prompts, Models, Settings, Login, 404, dựng từ `mocks/kb.ts`                                                                                                        |
| Graph                | `GraphCanvas` (SVG, bố cục lực đẩy `lib/graph-layout.ts`, bộ lọc, chú giải, kéo và zoom) cùng `GraphPage` có panel chi tiết. Người phụ trách giữ props nếu đổi engine                       |
| Chỗ để trống         | `SourcesPage`; người phụ trách lắp vào                                                                                                                                                      |
| `hooks/use-theme.ts` | Một store dùng chung cho nút trên rail và trang Settings                                                                                                                                    |

Tự kiểm tra: `cd apps/web && npm run dev`, mở `/qa`, bấm icon bảng màu ở rail để vào `/design`, chuyển sáng tối bằng icon mặt trăng.

AI hỗ trợ: Claude Code viết component, trang và mock data, tách file, soạn bản nháp doc; người làm duyệt giao diện từng trang và chạy các lệnh ở mục 4.

## 3. Quyết định và đánh đổi

Quy tắc shell responsive, token và trang lỗi đã cập nhật tại [design system](../ui/design-system.md), mục 3 và 5.1/5.8. PR sửa review nhắm vào nhánh PR #25 để diff chỉ chứa các sửa lỗi; merge PR sửa trước, rồi PR #25 vào `dev`. Nhánh dùng `dangnh/fix-ui-kit-review`, không thêm Jira key theo yêu cầu tên nhánh; commit vẫn ghi `Refs: SCRUM-299`.

| Quyết định                                                                                     | Phương án khác                      | Lý do chọn                                                             | Đánh đổi                                             |
| ---------------------------------------------------------------------------------------------- | ----------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------- |
| `components/` không import từ `mocks/`; kiểu dùng chung ở `types/kb.ts`, hằng ở `lib/kinds.ts` | Để kiểu và hằng trong `mocks/kb.ts` | Khi thay mock bằng API thật thì component không phải sửa               | Thêm hai file nhỏ                                    |
| Trang `/design` có layout và sidebar riêng, tách khỏi app                                      | Gộp chung rail của app              | Người xem catalog không lẫn với điều hướng app thật                    | Hai khung điều hướng phải giữ                        |
| `SidebarNav` có chế độ điều khiển bằng state (`activeTo`, `onNavigate`)                        | Demo dùng `NavLink` thật            | Demo không làm đổi URL của cả trang                                    | Hai chế độ trong một component                       |
| Mỗi file một component, tên `kebab-case.tsx`                                                   | Gom nhiều component một file        | Khớp `coding-rules.md` mục 5; import rõ ràng                           | Nhiều file nhỏ hơn                                   |
| Sources để trống có chủ đích; Graph có bản SVG tự viết                                         | Dùng thư viện graph ngay            | 18 nút không cần thư viện; người phụ trách đổi engine mà vẫn giữ props | Bố cục lực đẩy tự viết không phù hợp từ vài trăm nút |
| Chỉ dùng font Inter, bỏ Geist khỏi dependency                                                  | Giữ cả hai                          | Geist không được dùng ở đâu                                            | Không                                                |
| `useTheme` dùng `useSyncExternalStore`                                                         | `useState` trong từng component     | Rail và Settings cùng hiện nên hai state riêng sẽ lệch nhau            | Một store ở mức module                               |

## 4. Kiểm tra đã chạy

Đợt sửa review ngày 2026-12-17:

| Kiểm tra | Kết quả |
| --- | --- |
| `npm ci` sau khi bổ sung Playwright | Cài sạch thành công, audit không phát hiện vulnerability |
| `npm test` trên Node 24.15.0 | 6 suite, 32/32 test qua |
| `npx --yes --package=node@26 node node_modules/vitest/vitest.mjs run` | 32/32 qua, không cần `NODE_OPTIONS=--no-experimental-webstorage` |
| `npm run test:ui` | 55/55 test Chromium qua trên bản production; 48 route × 5 kích thước × 2 theme = 480 lượt kiểm tra bố cục |
| Kích thước kiểm tra | 320×740, 390×844, 768×1024, 1024×768, 1366×768 |
| Test review trên trình duyệt | Citation và Links mở/đóng, Send/textarea còn trong màn hình, nhãn focus input, SVG chứa đủ cột, workspace giữ khi điều hướng, 403/500/404 phân biệt, storage getter ném SecurityError vẫn mount/đổi theme |
| axe-core qua Playwright ngoài repo | 13 route đại diện × 3 kích thước × 2 theme = 78 lượt; 0 lỗi với các rule `color-contrast`, `label`, `button-name`, `select-name` |
| `npm run format:check`, `npm run lint`, `npm run build` | Qua; còn 2 warning Fast Refresh có sẵn và warning chunk >500 kB |
| `git diff --check` | Qua |

Chạy lại bộ kiểm tra UI: `cd apps/web`, `npm ci`, `npx playwright install chromium`, `npm run test:ui`. Playwright tự build và chạy preview ở cổng 4173; nếu dùng preview đang mở, cần build lại trước để kiểm tra đúng source hiện tại. Bộ test không gọi backend và không kiểm tra logic nghiệp vụ.

Codex hỗ trợ sửa UI, viết test và cập nhật docs; đã kiểm chứng bằng unit test, trình duyệt Chromium, kiểm tra axe và xem ảnh các trang đại diện.

| Lệnh                                  | Kết quả                                                                                           |
| ------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `npx tsc -b`                          | Không lỗi                                                                                         |
| `npx oxlint`                          | 0 lỗi; 2 cảnh báo `only-export-components` có sẵn ở `ui/button.tsx` và `context/auth-context.tsx` |
| `npx vitest run`                      | 4 file, 8 test qua (`api-error`, `use-theme`, `range-tabs`, `graph-layout`)                       |
| `npx prettier --check .`              | Qua                                                                                               |
| Mở 29 route bằng trình duyệt headless | Không trang rỗng, không lỗi console                                                               |

## 5. PR

https://github.com/KnowPathAI/knowpath-ai/pull/25

Sửa review: https://github.com/KnowPathAI/knowpath-ai/pull/31 (base `nguyentp/feat-ui-kit`; merge trước PR #25).

## 6. Còn mở

| Việc                                                                                         | Điều kiện                                         |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Trang Sources thật                                                                           | Người phụ trách task Nguồn                        |
| Graph cho dữ liệu lớn (thư viện chuyên dụng)                                                 | Khi số nút vượt khoảng 150                        |
| `LoginForm` còn tự kiểm tra, chưa dùng `react-hook-form` + `zod` như `coding-rules.md` mục 5 | Làm khi nối API đăng nhập                         |
| Nhiều tên file trong `components/ui` và `components/shared` trùng với PR #12 (cùng task)     | Chốt khi PR đầu tiên merge; PR sau xử lý conflict |
| Test cho phần lớn component còn thiếu                                                        | Bổ sung theo từng task dùng component đó          |
