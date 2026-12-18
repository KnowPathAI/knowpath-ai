# SCRUM-299: Bộ UI kit dùng chung và trang /design

| Thông tin        | Nội dung                                                         |
| ---------------- | ---------------------------------------------------------------- |
| Task             | [KPA S05: UI chung] https://bro73.atlassian.net/browse/SCRUM-299 |
| PR               | https://github.com/KnowPathAI/knowpath-ai/pull/25                |
| Người làm docs   | Từ Phúc Nguyên                                                   |
| Người review     | Hải Đăng                                                         |
| Version hiện tại | 1                                                                |

| Version | Ngày       | Người làm docs | Thay đổi |
| ------- | ---------- | -------------- | -------- |
| 1       | 2026-12-16 | Từ Phúc Nguyên | Bản đầu  |

## 1. Task làm gì

Dựng một bộ component và token dùng chung cho `apps/web` để các task mock UI (SCRUM-307 đến SCRUM-311) ghép trang từ cùng một nguồn, kèm trang `/design` liệt kê những gì đã có.

## 2. Kết quả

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

| Lệnh                                  | Kết quả                                                                                           |
| ------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `npx tsc -b`                          | Không lỗi                                                                                         |
| `npx oxlint`                          | 0 lỗi; 2 cảnh báo `only-export-components` có sẵn ở `ui/button.tsx` và `context/auth-context.tsx` |
| `npx vitest run`                      | 4 file, 8 test qua (`api-error`, `use-theme`, `range-tabs`, `graph-layout`)                       |
| `npx prettier --check .`              | Qua                                                                                               |
| Mở 29 route bằng trình duyệt headless | Không trang rỗng, không lỗi console                                                               |

## 5. PR

https://github.com/KnowPathAI/knowpath-ai/pull/25

## 6. Còn mở

| Việc                                                                                         | Điều kiện                                         |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Trang Sources thật                                                                           | Người phụ trách task Nguồn                        |
| Graph cho dữ liệu lớn (thư viện chuyên dụng)                                                 | Khi số nút vượt khoảng 150                        |
| `LoginForm` còn tự kiểm tra, chưa dùng `react-hook-form` + `zod` như `coding-rules.md` mục 5 | Làm khi nối API đăng nhập                         |
| Nhiều tên file trong `components/ui` và `components/shared` trùng với PR #12 (cùng task)     | Chốt khi PR đầu tiên merge; PR sau xử lý conflict |
| Test cho phần lớn component còn thiếu                                                        | Bổ sung theo từng task dùng component đó          |
