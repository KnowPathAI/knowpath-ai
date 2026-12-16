# SCRUM-299: bộ UI kit dùng chung và trang /design

## Đã làm

- Bộ component `apps/web/src/components/{ui,charts,shared}`: nguyên tử (Button, Input, Switch, Badge, Tabs, Table, Dialog...), biểu đồ SVG (Line, Bar, Sparkline, Donut) và component ghép (PageHeader, EmptyState, ErrorState, KpiCard, SettingRow, WikiTree, MarkdownReader, CitationChip...). Mỗi file một component.
- Token màu, chữ, bo góc trong `styles/tokens.css`, có chế độ sáng và tối. Không viết hex trong component.
- Trang `/design` (sidebar riêng, tách khỏi app thật): 8 trang mẫu chia nhóm Basics và Composed, mỗi component có chỗ trưng bày.
- App mock chạy bằng `mocks/kb.ts`: Chat có citation, Wiki, Prompts, Models, Settings, Login, 404 và các trang phụ.
- Graph (`GraphCanvas`) và Sources để trống có chủ đích, người phụ trách lắp vào, giữ nguyên props.
- Hook `use-theme` dùng chung (rail và Settings đồng bộ), có test.

## Quyết định hẹp

- `components/` không import từ `mocks/`; kiểu dùng chung nằm ở `types/` và `lib/kinds.ts`.
- Demo trong `/design` không dùng router thật (`SidebarNav` có chế độ điều khiển bằng state).
- Bỏ Geist, chỉ dùng Inter.
- Đã xóa các trang không cần: Hub, Admin, Library, KB, Teams, trang liệt kê tất cả trang.

## Còn mở

- Graph canvas thật (sigma hoặc force-graph) và trang Sources thật.
- Form đăng nhập còn tự kiểm tra, chưa dùng `react-hook-form` + `zod` như `coding-rules.md` mục 5.
- Nhiều tên file trùng với PR #12; cần đối chiếu khi merge.

## Kiểm tra

`tsc -b`, `oxlint`, `vitest run`, `prettier --check` đều qua; mở thử 29 route không lỗi console.
