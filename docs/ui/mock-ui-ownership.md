# Phân việc mock UI theo người

| Thông tin        | Nội dung                                                                    |
| ---------------- | --------------------------------------------------------------------------- |
| Task             | [KPA S13a-e: mock UI] SCRUM-307, SCRUM-308, SCRUM-309, SCRUM-310, SCRUM-311 |
| Người làm docs   | Từ Phúc Nguyên                                                              |
| Người review     | Hải Đăng                                                                    |
| Version hiện tại | 4                                                                           |

| Version | Ngày       | Người làm docs       | Thay đổi                                                                                                        |
| ------- | ---------- | -------------------- | --------------------------------------------------------------------------------------------------------------- |
| 1       | 2026-12-16 | Từ Phúc Nguyên       | Bản đầu: mỗi người một thư mục, một file route, các trang trống ghi sẵn việc                                    |
| 2       | 2026-12-20 | Nguyễn Hữu Minh Tuấn | Theo review PR #33: bỏ Wiki công khai khỏi phạm vi SCRUM-311, Workspace thành Settings hai tab                  |
| 3       | 2026-12-21 | Từ Phúc Nguyên       | Cập nhật dòng của Nguyên (SCRUM-308): thêm `/mcp/:id`, `/admin/users`, `/admin/activity` và các trang tương ứng |
| 4       | 2026-12-21 | Phạm Đăng Khoa       | Đồng bộ route, reviewer và phạm vi Study Space theo review SCRUM-310                           |

Khung `apps/web` đã chia sẵn để năm người làm song song mà không sửa chung file. Luật giao diện chung nằm ở [design-system.md](design-system.md). Hạn cả năm task: 2026-12-18; cả năm bị chặn bởi SCRUM-299 (khung UI chung).

## 1. Quy tắc làm song song

| Quy tắc                                                                                                                                             | Lý do                                                                                                  |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Chỉ sửa trong thư mục feature của mình và file `routes.tsx` của thư mục đó. Không sửa `app/router.tsx`                                              | `router.tsx` chỉ ghép các `routes.tsx`, sửa chung là conflict                                          |
| Dữ liệu giả của mình để ở `mocks/<domain>.ts` mới. Không thêm vào `mocks/kb.ts`                                                                     | Một file mock chung cho năm người là conflict                                                          |
| Component dùng chung mới: một file trong `components/shared/` (hoặc `ui/` nếu là phần tử nhỏ), một component một file. Thêm một ví dụ vào `/design` | Người khác tìm thấy và không viết lại                                                                  |
| Không sửa token (`styles/tokens.css`) và component có sẵn trong `components/ui/` trong PR của feature                                               | Đổi token hay `ui/` ảnh hưởng mọi trang. Cần đổi thì mở PR nhỏ riêng cho người phụ trách UI dùng chung |
| Mục rail trái (`app/root-layout.tsx`) đã đủ cho năm người. Thêm màn hình thì thêm vào `SectionLayout` của feature mình                              | Không thêm mục rail mới                                                                                |
| Mỗi task một PR vào `dev`, nhánh `<tên>/feat-<chủ đề>`, commit scope `web`                                                                          | Quy tắc repo                                                                                           |
| Mỗi màn hình có loading (`Skeleton`), empty (`EmptyState`), error (`Alert` hoặc `ErrorState`)                                                       | Tiêu chí nghiệm thu của task                                                                           |
| Viết luồng người dùng 1 trang vào file `docs/ui/...` ghi trong bảng dưới                                                                            | Output của task                                                                                        |

## 2. Ai làm gì

| Người  | Task                                         | Route                                                                                             | Thư mục                                                       | Trang trống đã tạo                                                                                                           |
| ------ | -------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Minh   | SCRUM-307 Thư viện nguồn                     | `/sources`, `/sources/upload`, `/sources/search`                                                  | `features/sources/`                                           | `SourceLibraryPage`, `SourceUploadPage`, `SourceSearchPage`                                                                  |
| Nguyên | SCRUM-308 Chat citation, MCP, Admin          | `/qa`, `/mcp`, `/mcp/:id`, `/admin`, `/admin/users`, `/admin/monitoring`, `/admin/activity`       | `features/qa/`, `features/mcp/`, `features/admin/`            | `QaPage` (đã có), `McpConnectorsPage`, `McpConnectorPage`, `ProvidersPage`, `UsersPage`, `MonitoringPage`, `ActivityLogPage` |
| Đăng   | SCRUM-309 Wiki editor, Graph, lint           | `/wiki`, `/wiki/edit`, `/wiki/revisions`, `/wiki/lint`, `/graph`                                  | `features/wiki/`, `features/graph/`                           | `WikiPage` (đọc, đã có), `WikiEditorPage`, `WikiRevisionsPage`, `LintReportPage`, `GraphPage` (trống)                        |
| Khoa   | SCRUM-310 Study Space                        | `/study`, `/study/paths`, `/study/paths/new`, `/study/paths/:pathId/learn` | `features/study/`                                             | Home, Paths, PathCreate, Learn; Cards/Quiz/Explain phase; Memory hoãn theo review 2026-12-21          |
| Tuấn   | SCRUM-311 Đăng nhập, Workspace, Slide, Video | `/login`, `/register`, `/workspace/settings/*`, `/studio`, `/studio/video`                        | `features/auth/`, `features/account/`, `features/generation/` | `LoginPage`, `RegisterPage` (đã có, thêm OTP), `WorkspaceSettingsPage`, `SlidesPage`, `VideoPage`                            |

Study (Khoa) và Studio (Tuấn) là hai route và hai thư mục khác nhau nên hai người không chạm vào cùng một file. Mỗi trang trống liệt kê màn hình cần làm và component có sẵn nên dùng.

## 3. Tài liệu luồng và người review

| Người  | File luồng người dùng           | Người review (theo Jira) |
| ------ | ------------------------------- | ------------------------ |
| Minh   | `docs/ui/source-library.md`     | Hải Đăng                 |
| Nguyên | `docs/ui/qa-admin.md`           | Hải Đăng                 |
| Đăng   | `docs/ui/wiki-graph.md`         | Nguyên                   |
| Khoa   | `docs/ui/study-space.md`        | Hải Đăng, Từ Phúc Nguyên |
| Tuấn   | `docs/ui/account-generation.md` | Hải Đăng                 |

## 4. Component còn thiếu theo người

Kit đã có thêm các mẫu dùng chung ở `/design/collections`, `/design/files`, `/design/workflows`; API và cách tích hợp nằm ở [design-system.md mục 4.4](design-system.md#44-component-cho-các-chức-năng-mở-rộng). Feature truyền dữ liệu/callback, không đưa API và nghiệp vụ vào component.

| Nhu cầu                  | Component có thể dùng                                           |
| ------------------------ | --------------------------------------------------------------- |
| Upload, preview, tiến độ | `FileDropzone`, `UploadQueueItem`, `FilePreview`, `JobProgress` |
| Tìm kiếm, lọc, danh sách | `FilterBar`, `DataTable`, `Pagination`, `SearchResultItem`      |
| Chọn nguồn/trang/model   | `Combobox`, `MultiSelect`, `ResourcePicker`                     |
| Xác nhận và form         | `ConfirmDialog`, `UnsavedChangesDialog`, `FormField`            |
| Token, quota             | `ApiKeyRow`, `SecretReveal`, `CopyButton`, `UsageMeter`         |

Các phần đặc thù còn cần làm trong feature tương ứng:

| Người  | Còn thiếu                                                                                                                |
| ------ | ------------------------------------------------------------------------------------------------------------------------ |
| Minh   | Ghép thư viện nguồn, upload và preview với dữ liệu thật; renderer đặc thù nếu định dạng chưa có trong `FilePreview`      |
| Nguyên | Ghép phạm vi hỏi với `ResourcePicker`; cấu hình scope/hiện token một lần bằng `ApiKeyRow` và bảng token bằng `DataTable` |
| Đăng   | Gợi ý wikilink khi gõ `[[` (cần Popover hoặc Command), khung so sánh revision (diff)                                     |
| Khoa   | Đã có thẻ lật, quiz đa dạng và thư viện mở; bỏ khóa bước theo review 2026-12-21. UI Memory chờ F31 chốt                  |
| Tuấn   | Ô nhập OTP, hàng thành viên có vai trò, ảnh thu nhỏ slide, vùng phát video                                               |

Popover và Command lấy bằng `npx shadcn@latest add popover command` vào `components/ui/`. Người đầu tiên cần thì thêm, các người sau dùng lại.

## 5. Điểm cần chú ý

| Điểm                        | Ghi chú                                                                                                                                                           |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Trang ngoài khung phân việc | `prompts`, `models`, `home`, `store`, `settings`, `landing` chưa thuộc task nào trong năm task; để nguyên trong `router.tsx` cho tới khi có người nhận hoặc bị bỏ |
| Reviewer dồn                | Đăng review ba task (SCRUM-307, 308, 311) ngoài task của mình                                                                                                     |
| Chờ SCRUM-299               | Cả năm task chờ khung UI chung; chạy `git pull` từ `dev` sau khi nó merge để lấy khung                                                                            |
