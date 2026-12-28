# Design system giao diện KPA

| Thông tin        | Nội dung                                                         |
| ---------------- | ---------------------------------------------------------------- |
| Task             | [KPA S05: UI chung] https://bro73.atlassian.net/browse/SCRUM-299 |
| Người làm docs   | Từ Phúc Nguyên                                                   |
| Người review     | Hải Đăng                                                         |
| Version hiện tại | 7                                                                |

| Version | Ngày       | Người làm docs | Thay đổi                                                                                             |
| ------- | ---------- | -------------- | ---------------------------------------------------------------------------------------------------- |
| 1       | 2026-12-16 | Từ Phúc Nguyên | Viết lại thành bộ luật khớp với code: token, API từng component, mẫu bố cục, quy tắc cho người và AI |
| 2 | 2026-12-17 | Hải Đăng | Bổ sung shell workspace, navigation responsive, trang lỗi và token tương phản AA sau review PR #25 |
| 3 | 2026-12-17 | Hải Đăng | Bổ sung component dùng chung cho collection, file/job, action/form và quy tắc tích hợp |
| 4 | 2026-12-17 | Hải Đăng | Bổ sung ContentState và ví dụ trạng thái nội dung trong Feedback cho mock Wiki/Graph |
| 5 | 2026-12-17 | Hải Đăng | Mở rộng vùng đọc Wiki và căn nội dung cùng header trên màn hình rộng |
| 6 | 2026-12-17 | Nguyễn Hữu Minh Tuấn | Bổ sung `OtpInput`, `MemberRow`, `SlidePreview`, `SlideThumbnail`, `VideoPlayer` (SCRUM-311)         |
| 7 | 2026-12-19 | Nguyễn Hữu Minh Tuấn | Thay `SlidePreview`, `SlideThumbnail` bằng `SlideCanvas` (theo review PR #33)                        |

Tài liệu này là luật cho mọi người và mọi AI agent viết giao diện trong `apps/web`. Đọc hết mục 0 và mục 8 trước khi viết dòng UI đầu tiên. Chỗ nào tài liệu và code khác nhau thì sửa cả hai trong cùng một PR. Bản xem được của mọi component nằm ở route `/design`.

## 0. Quy trình bắt buộc khi viết UI

1. Mở `/design` (hoặc đọc mục 4) tìm component có sẵn. Có thì dùng, không tự dựng lại.
2. Cần màu, cỡ chữ, bo góc, bóng: lấy từ mục 3. Không có thì thêm token trước (mục 3.7), không viết giá trị rời.
3. Trang mới đặt ở `features/<domain>/pages/` và chỉ ghép component (mục 2, mục 5).
4. Chưa có component phù hợp thì thêm mới theo mục 7, kèm chỗ trưng bày ở `/design`.
5. Trước khi commit chạy `npm run lint`, `npx tsc -b`, `npm test`, `npm run format`.

## 1. Nguyên tắc

| Nguyên tắc                   | Ý nghĩa trong code                                                                                                                  |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Sạch, ít màu                 | Nền trắng hoặc `surface`, một màu nhấn `primary`. Màu loại (`type-*`) chỉ dùng cho ô icon, nút graph, nhãn loại                     |
| Rõ phân cấp                  | Tiêu đề đậm, mô tả `muted-foreground`. Mỗi màn hình đúng một nút `primary`                                                          |
| Bố cục ba vùng               | Rail trái 72px, vùng nội dung, panel chi tiết bên phải khi cần                                                                      |
| Một cách làm cho mỗi việc    | Một cỡ icon cho một vị trí, một kiểu badge, một kiểu hàng chọn. Cần kiểu mới thì thêm vào tài liệu này                              |
| Token trước, giá trị sau     | Mọi màu, bóng, bo góc đi qua biến trong `styles/tokens.css`                                                                         |
| Tự thiết kế, không chép      | Không dùng logo, icon, ảnh, chữ của sản phẩm khác. Icon lấy từ `lucide-react`                                                       |
| Chữ giao diện bằng tiếng Anh | Nhãn nút, tiêu đề, thông báo, `aria-label` viết tiếng Anh, câu ngắn. Mock data cũng tiếng Anh, trừ tùy chọn ngôn ngữ ("Tiếng Việt") |

## 2. Cấu trúc thư mục `apps/web/src`

| Thư mục                     | Chứa gì                                                                                                             | Được import từ             |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `app/`                      | Router, provider, khung ứng dụng (`root-layout.tsx`). Không chứa logic nghiệp vụ                                    | Không ai                   |
| `features/<domain>/pages/`  | Trang của từng domain, `PascalCase.tsx`, ví dụ `WikiPage.tsx`                                                       | `app/router.tsx`           |
| `features/<domain>/` (khác) | Layout riêng của domain (`DesignLayout.tsx`), component chỉ domain đó dùng                                          | Cùng domain                |
| `components/ui/`            | Phần tử nhỏ, không biết nghiệp vụ: Button, Input, Switch, Badge, Tabs, Dialog                                       | `components/`, `features/` |
| `components/charts/`        | Biểu đồ SVG: `line-chart`, `bar-chart`, `sparkline`, `donut-chart`; `chart-scale.ts` và `chart-axes.tsx` dùng chung | `components/`, `features/` |
| `components/shared/`        | Component ghép từ `ui/`, dùng ở nhiều trang                                                                         | `features/`                |
| `hooks/`                    | Hook dùng chung, `use-*.ts` (ví dụ `use-theme.ts`)                                                                  | Mọi nơi                    |
| `lib/`                      | Hàm thuần, hằng dùng chung (`utils.ts`, `kinds.ts`, `http/`)                                                        | Mọi nơi                    |
| `types/`                    | Kiểu dùng chung (`kb.ts`)                                                                                           | Mọi nơi                    |
| `mocks/`                    | Dữ liệu giả cho mock UI                                                                                             | Chỉ `features/`            |
| `styles/`                   | `tokens.css`                                                                                                        | `index.css`                |

Quy tắc phụ thuộc, `components/` và `hooks/` không được vi phạm:

| Cấm                                 | Lý do                                                                           |
| ----------------------------------- | ------------------------------------------------------------------------------- |
| `components/` import từ `features/` | Component dùng chung không phụ thuộc trang                                      |
| `components/` import từ `mocks/`    | Thay mock bằng API thật thì component không phải sửa. Dữ liệu đi vào bằng props |
| `features/A` import từ `features/B` | Cần dùng chung thì đưa lên `components/shared/`                                 |
| `ui/` import từ `shared/`           | Phụ thuộc đi một chiều: `ui` → `shared` → `features`                            |

Tên file: component `PascalCase.tsx` trong `features/`; mọi chỗ khác `kebab-case.ts(x)`. Một component chính mỗi file. Test cạnh file được test: `*.test.ts(x)`.

Route và mock theo từng feature (để nhiều người làm song song):

| Quy tắc        | Cách làm                                                                                                                               |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Route          | Mỗi feature khai báo route trong `features/<domain>/routes.tsx` (`RouteObject[]`). `app/router.tsx` chỉ ghép, không sửa khi thêm trang |
| Nhiều màn hình | Dùng `SectionLayout` (sidebar + nội dung) trong `routes.tsx`; mục menu khai báo bằng `NavGroup`, mục trang gốc có `end: true`          |
| Mock           | Dữ liệu giả mới ở `mocks/<domain>.ts`, không thêm vào `mocks/kb.ts`                                                                    |
| Trang chưa làm | Dùng `ScaffoldPage`: ghi sẵn màn hình cần làm, component nên dùng, file doc luồng                                                      |
| Phân việc      | Ai làm trang nào: [mock-ui-ownership.md](mock-ui-ownership.md)                                                                         |

## 3. Token

Mọi token là biến CSS trong `apps/web/src/styles/tokens.css`, đã ánh xạ sang Tailwind bằng `@theme inline` trong cùng file. Dùng qua tên class (`bg-primary`, `text-muted-foreground`, `border-border`, `rounded-xl`, `shadow-card`), không dùng `var(--...)` trong className. Chỗ bắt buộc dùng `var(--...)` (thuộc tính SVG như `stroke`, hoặc `style` cho giá trị tính toán) thì vẫn chỉ dùng tên token.

### 3.1 Màu nền và chữ

| Token (class)      | Sáng      | Tối       | Dùng cho                                                                    |
| ------------------ | --------- | --------- | --------------------------------------------------------------------------- |
| `background`       | `#ffffff` | `#1a2332` | Nền trang, thẻ, ô nhập, hộp thoại                                           |
| `surface`          | `#f8fafc` | `#212c3d` | Panel chi tiết, vùng phụ, nền `code`                                        |
| `rail`             | `#f1f5f9` | `#131b29` | Rail trái, ô tìm kiếm, nền chip, thanh tiến trình, skeleton, hover của hàng |
| `selected`         | `#e2e8f0` | `#303d52` | Hàng hoặc mục đang chọn                                                     |
| `border`           | `#e5e7eb` | `#3a4860` | Viền thẻ, ô nhập, đường kẻ. Mặc định mọi `border` đã dùng màu này           |
| `foreground`       | `#111827` | `#f1f5f9` | Chữ chính, tiêu đề                                                          |
| `muted-foreground` | `#596579` | `#b4c0d2` | Chữ phụ, mô tả, icon phụ                                                    |

### 3.2 Màu nhấn và trạng thái

| Token                            | Sáng                  | Tối                   | Dùng cho                                         |
| -------------------------------- | --------------------- | --------------------- | ------------------------------------------------ |
| `primary` / `primary-foreground` | `#1d4ed8` / `#ffffff` | `#60a5fa` / `#0f172a` | Nút chính, liên kết, tab đang chọn, công tắc bật |
| `primary-soft`                   | `#dbeafe`             | `#172f59`             | Nền nhạt cho thông tin, chip trích dẫn, avatar   |
| `ink` / `ink-foreground`         | `#0f172a` / `#ffffff` | `#e2e8f0` / `#0f172a` | Nút tối, logo, avatar rail                       |
| `success` / `success-soft`       | `#15803d` / `#dcfce7` | `#4ade80` / `#052e16` | Thành công, tăng                                 |
| `warning` / `warning-soft`       | `#92400e` / `#fef3c7` | `#fbbf24` / `#451a03` | Đang xử lý, cảnh báo                             |
| `danger` / `danger-soft`         | `#b91c1c` / `#fee2e2` | `#f87171` / `#450a0a` | Lỗi, xóa, giảm                                   |
| `switch-off`                     | `#475569`             | `#55657d`             | Công tắc tắt                                     |
| `ring`                           | `#2563eb`             | `#2563eb`             | Viền focus                                       |

### 3.3 Màu loại đối tượng

Dùng cho `Tile`, nút graph, nhãn loại. Giống nhau ở hai chế độ.

| Token           | Giá trị   | Loại      |
| --------------- | --------- | --------- |
| `type-entity`   | `#2563eb` | Thực thể  |
| `type-concept`  | `#8d50f2` | Khái niệm |
| `type-source`   | `#f28a0b` | Nguồn     |
| `type-query`    | `#0fad83` | Câu hỏi   |
| `type-overview` | `#f8bf12` | Tổng quan |
| `type-other`    | `#5f6a7d` | Khác      |

`graph-bg` là nền vùng graph (`#f8fafc` sáng, `#141c2a` tối). Bộ tên shadcn (`card`, `popover`, `muted`, `accent`, `secondary`, `destructive`, `input`) là bí danh trỏ về các token trên, để component shadcn thêm bằng `npx shadcn@latest add` chạy được.

### 3.4 Chữ

| Mục      | Quy tắc                                                                                                                                                                                                     |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Font     | `Inter Variable` (class `font-sans`, mặc định cho `html`). Mã: `font-mono`                                                                                                                                  |
| Cỡ nền   | `body` là `text-sm` (14px)                                                                                                                                                                                  |
| Cỡ dùng  | `text-xs` nhãn, badge, chú thích; `text-sm` nội dung giao diện; `text-base` đoạn đọc (wiki, chat); `text-lg` tiêu đề phần; `text-xl` tiêu đề trang trống; `text-2xl` đến `text-3xl` tiêu đề trang và số KPI |
| Độ đậm   | `font-medium` nhãn, `font-semibold` tiêu đề, `font-bold` chỉ logo và tiêu đề trang lớn. Không dùng `font-light`                                                                                             |
| Giới hạn | Tối đa 4 cỡ chữ trên một màn hình                                                                                                                                                                           |
| Dòng đọc | `MarkdownReader`: cột 720px, `leading-[1.7]`                                                                                                                                                                |

### 3.5 Khoảng cách, bo góc, bóng, icon

| Mục              | Quy tắc                                                                                                                                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lưới             | Bội của 4px (class `gap-*`, `p-*` của Tailwind). Không dùng `p-[13px]`                                                                                                                                        |
| Đệm trang        | `p-8` cho trang có `PageHeader`; `p-6` cho vùng soạn thảo; `p-4` cho thẻ                                                                                                                                      |
| Khoảng giữa khối | `gap-8` giữa các khối lớn, `gap-4` giữa các thẻ, `gap-2` đến `gap-3` trong một hàng                                                                                                                           |
| Bo góc           | `rounded-md` (8px) chip nhỏ; `rounded-lg` (10px) nút, ô nhập, ô chọn; `rounded-xl` (12px) thẻ, hàng chọn, menu, ô tìm kiếm; `rounded-2xl` (16px) hộp thoại, khung lớn; `rounded-full` badge, avatar, công tắc |
| Bóng             | `shadow-card` chỉ khi hover thẻ; `shadow-overlay` cho menu, hộp thoại, toast. Không dùng bóng khác                                                                                                            |
| Icon             | Chỉ `lucide-react`, bọc bằng `<Icon icon={X} size="sm                                                                                                                                                         | md  | lg" />`(16, 20, 24px; nét 1.75). Không đặt`size`hay`strokeWidth` trực tiếp lên icon lucide |

### 3.6 Chế độ sáng và tối

| Mục        | Quy tắc                                                                                                                                            |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cơ chế     | Class `dark` trên `<html>`. Lưu khóa `theme` nếu truy cập được `localStorage`; khi bị chặn hoặc ghi lỗi, giữ lựa chọn trong bộ nhớ của phiên trang |
| Cách đổi   | Chỉ qua hook `useTheme()` (`hooks/use-theme.ts`): `{ theme, setTheme, toggle }`. Mọi nơi dùng chung một store nên không bao giờ lệch nhau          |
| Viết style | Chỉ dùng class token. Không viết `dark:` trong component, vì token đã đổi giá trị theo chế độ                                                      |
| Mặc định   | Sáng. Graph và wiki nên kiểm tra cả hai chế độ                                                                                                     |

### 3.7 Thêm hoặc đổi token

1. Thêm biến vào `:root` và `.dark` trong `tokens.css`.
2. Thêm dòng `--color-<tên>: var(--<tên>)` vào khối `@theme inline`.
3. Thêm dòng vào bảng ở mục 3 và ô màu ở `/design/colors` (`ColorsPage.tsx`).
4. Kiểm tra độ tương phản chữ trên nền đủ 4.5:1 ở cả hai chế độ.

## 4. Component

Mọi component dưới đây nhận thêm `className` nếu là phần tử đơn, trừ khi ghi khác. Ví dụ dùng nằm ở `/design`.

### 4.1 `components/ui`

| Component                                                                                                 | Props chính                                                                                                                                                                                           | Quy cách                                                                                                                                            |
| --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                                                                                                  | `variant`: `primary` (mặc định), `ink`, `outline`, `soft`, `ghost`, `danger`, `link`; `size`: `sm` (32px), `md` (40px, mặc định), `lg` (44px), `icon-sm` (32px vuông), `icon` (40px vuông); `asChild` | Một `primary` mỗi màn hình. `ink` cho hành động phụ nổi bật. `danger` là nền đỏ nhạt chữ đỏ, dùng cho xóa. Nút chỉ có icon bắt buộc có `aria-label` |
| `Input`, `Textarea`                                                                                       | Props của `<input>`, `<textarea>`                                                                                                                                                                     | Cao 40px, viền `border`, focus viền `primary`                                                                                                       |
| `SearchInput`                                                                                             | Props của `<input>`                                                                                                                                                                                   | Nền `rail`, không viền, bo `xl`, icon kính lúp bên trái                                                                                             |
| `Field`                                                                                                   | `label`, `hint?`, `error?`, `htmlFor?`, `children`                                                                                                                                                    | Bọc một ô nhập: nhãn trên, gợi ý hoặc lỗi dưới. Mọi form dùng `Field`, không tự viết nhãn                                                           |
| `Label`                                                                                                   | Props của nhãn Radix                                                                                                                                                                                  | Dùng khi không cần `Field` (ví dụ cạnh radio)                                                                                                       |
| `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`                                   | Như Radix Select                                                                                                                                                                                      | Cao 40px. Danh sách bo `xl`, bóng `overlay`                                                                                                         |
| `Switch`                                                                                                  | Như Radix Switch (`checked`, `onCheckedChange`)                                                                                                                                                       | 52x28px. Bật `primary`, tắt `switch-off`. Cần `aria-label` nếu không có nhãn bên cạnh                                                               |
| `Checkbox`                                                                                                | Như Radix Checkbox                                                                                                                                                                                    | 20px, bo `md`                                                                                                                                       |
| `RadioGroup`, `RadioItem`                                                                                 | Như Radix RadioGroup                                                                                                                                                                                  | Dùng cho lựa chọn một trong ít mục (2 đến 5)                                                                                                        |
| `TagInput`                                                                                                | `value: string[]`, `onChange`, `placeholder?`                                                                                                                                                         | Nhập nhiều thẻ, Enter để thêm                                                                                                                       |
| `Badge`                                                                                                   | `tone`: `neutral` (mặc định), `info`, `success`, `warning`, `danger`; `icon?`                                                                                                                         | Viên thuốc cao 24px, chữ `xs`. Nền `*-soft`, chữ cùng màu. Trạng thái phải có icon, không chỉ dựa vào màu                                           |
| `Alert`                                                                                                   | `tone`: `info` (mặc định), `success`, `warning`, `danger`; `title?`, `children`                                                                                                                       | Khối thông báo trong trang, có `role="alert"`, icon tự chọn theo `tone`                                                                             |
| `Card`                                                                                                    | Props của `<div>`                                                                                                                                                                                     | Nền `background`, viền, bo `xl`, đệm `p-4`; hover có `shadow-card`                                                                                  |
| `Tile`                                                                                                    | `icon`, `kind`: `entity` (mặc định), `concept`, `source`, `query`, `overview`, `other`; `size`: `md` (32px), `lg` (40px)                                                                              | Ô icon màu theo loại, icon trắng                                                                                                                    |
| `Avatar`                                                                                                  | `name`, `src?`, `size`: `sm`, `md`, `lg`                                                                                                                                                              | Không có `src` thì hiện chữ cái đầu, nền `primary-soft`                                                                                             |
| `ListRow`                                                                                                 | `leading?`, `title`, `description?`, `trailing?`, `selected?`, `onClick`                                                                                                                              | Hàng chọn: vùng bấm là nút ở trái, `trailing` (Switch, menu) nằm ngoài nút để không lồng nút trong nút                                              |
| `KeyValue`                                                                                                | `label`, `children`                                                                                                                                                                                   | Hàng "nhãn - giá trị" trong `<dl>`                                                                                                                  |
| `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`                                                          | Như Radix Tabs                                                                                                                                                                                        | Gạch chân `primary` cho tab chọn                                                                                                                    |
| `Table`, `THead`, `TR`, `TH`, `TD`                                                                        | Props HTML tương ứng                                                                                                                                                                                  | Kẻ ngang mảnh, không kẻ cột, tiêu đề xám                                                                                                            |
| `Dialog`, `DialogTrigger`, `DialogClose`, `DialogContent`                                                 | `DialogContent`: `title`, `description?`, `children`                                                                                                                                                  | Hộp thoại giữa màn hình, bo `2xl`. Nút hủy trước, nút xác nhận sau, bên phải                                                                        |
| `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuSeparator` | `DropdownMenuItem`: `danger?`                                                                                                                                                                         | Mục xóa đặt cuối, sau `DropdownMenuSeparator`, có `danger`                                                                                          |
| `Tooltip`                                                                                                 | `label`, `children`                                                                                                                                                                                   | Cho nút chỉ có icon. Không giấu thông tin quan trọng trong tooltip                                                                                  |
| `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`                                      | Như Radix Accordion                                                                                                                                                                                   | Danh sách hỏi đáp, hướng dẫn                                                                                                                        |
| `CollapsibleSection`                                                                                      | `title`, `badge?`, `defaultOpen?` (mặc định mở), `children`                                                                                                                                           | Nhóm tùy chọn nâng cao                                                                                                                              |
| `Progress`                                                                                                | `value` (0 đến 100)                                                                                                                                                                                   | Thanh cao 8px. Cần `aria-label`                                                                                                                     |
| `Skeleton`                                                                                                | Props của `<div>`                                                                                                                                                                                     | Khối giữ chỗ khi tải. Đặt kích thước bằng class                                                                                                     |
| `Icon`                                                                                                    | `icon`, `size?`: `sm` (mặc định), `md`, `lg`                                                                                                                                                          | Bọc mọi icon lucide                                                                                                                                 |

### 4.2 `components/charts`

Biểu đồ SVG viết tay, nhận dữ liệu qua props, dùng token màu. `Point = { label: string; value: number }`.

| Component    | Props                           | Ghi chú                                                                |
| ------------ | ------------------------------- | ---------------------------------------------------------------------- |
| `LineChart`  | `data: Point[]`                 | Trục Y chia 3 mức, trục X hiện tối đa khoảng 6 nhãn                    |
| `BarChart`   | `data: Point[]`                 | Cột bo 3px, màu `primary`                                              |
| `Sparkline`  | `data: number[]`                | Đường nhỏ 96x32px, không trục. Đặt cạnh số KPI                         |
| `DonutChart` | `data: Array<{ label, value }>` | Kèm chú giải và phần trăm. Màu lấy theo thứ tự `type-*`. Tối đa 5 phần |

Mọi biểu đồ nằm trong `ChartCard` (có tiêu đề), không đặt trần trên trang.

### 4.3 `components/shared`

| Nhóm            | Component                                       | Props chính                                                                                                                                 | Dùng khi                                                                                                                                                                                                                          |
| --------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Khung trang     | `PageHeader`                                    | `title`, `description?`, `actions?`                                                                                                         | Đầu mọi trang nội dung. Nút chính của trang nằm ở `actions`                                                                                                                                                                       |
|                 | `AppRail`                                       | `items: RailItem[]`, `footer?`                                                                                                              | Rail trái 72px của app (chỉ `root-layout.tsx` dùng)                                                                                                                                                                               |
|                 | `SidebarNav`                                    | `groups: NavGroup[]`; chế độ router: để trống; chế độ điều khiển: `activeTo`, `onNavigate`                                                  | Menu dọc có nhóm. Chế độ điều khiển dùng cho demo, không đổi URL                                                                                                                                                                  |
|                 | `SidePanel`                                     | `title`, `onClose`, `children`                                                                                                              | Panel chi tiết bên phải (đọc nguồn, backlinks)                                                                                                                                                                                    |
|                 | `SectionLayout`                                 | `title`, `groups: NavGroup[]`                                                                                                               | Sidebar trái + `<Outlet />` cho feature nhiều màn hình (Study, Sources, Studio, Admin)                                                                                                                                            |
|                 | `ScaffoldPage`                                  | `title`, `description`, `screens`, `uses`, `doc`                                                                                            | Trang trống ghi việc cho người phụ trách; thay cả thân trang khi bắt đầu làm                                                                                                                                                      |
|                 | `ThemeToggle`                                   | không                                                                                                                                       | Nút sáng/tối ở rail                                                                                                                                                                                                               |
|                 | `Logo`                                          | `className?`                                                                                                                                | Logo chữ + ô K                                                                                                                                                                                                                    |
| Trạng thái      | `EmptyState`                                    | `title`, `description?`, `action?`                                                                                                          | Danh sách hoặc trang chưa có dữ liệu. Một nút chính                                                                                                                                                                               |
|                 | `ErrorState`                                    | `code`, `title`, `text`, `icon`, `actions?`, `compact?`                                                                                     | Trang lỗi (404, 500): nền trắng, icon xám, mã lỗi, tiêu đề, một câu, nút. `compact` khi đặt trong khung                                                                                                                           |
|                 | `StatusBadge`                                   | `status`: `ready`, `parsing`, `pending`, `failed`                                                                                           | Trạng thái nguồn, có icon riêng                                                                                                                                                                                                   |
| Form và cài đặt | `SettingsSection`                               | `title`, `description?`, `children`                                                                                                         | Nhóm các hàng cài đặt                                                                                                                                                                                                             |
|                 | `SettingRow`                                    | `title`, `description?`, `children`                                                                                                         | Một hàng: chữ bên trái, điều khiển bên phải                                                                                                                                                                                       |
|                 | `LoginForm`                                     | `onSuccess?`                                                                                                                                | Form đăng nhập (tự kiểm tra email, mật khẩu từ 8 ký tự)                                                                                                                                                                           |
|                 | `ApiKeyRow`                                     | `value`, `label?`, `onRevoke?`                                                                                                              | Khóa API che mặt, hiện/ẩn, thu hồi                                                                                                                                                                                                |
|                 | `EditorHeader`, `EditorColumns`, `SectionTitle` | `EditorHeader`: `title`, `status?`, `starred?`, `onStar?`, `actions?`; `EditorColumns`: `left`, `right`; `SectionTitle`: `icon`, `children` | Trang soạn thảo hai cột (prompt, plugin)                                                                                                                                                                                          |
| Dashboard       | `StatCard`                                      | `icon`, `label`, `value`, `delta?`, `tone?`: `neutral`, `primary`                                                                           | Số liệu có icon                                                                                                                                                                                                                   |
|                 | `KpiCard`                                       | `label`, `value`, `delta?`, `series?`                                                                                                       | Số liệu kèm đường xu hướng                                                                                                                                                                                                        |
|                 | `ChartCard`                                     | `title`, `description?`, `children`                                                                                                         | Khung cho một biểu đồ                                                                                                                                                                                                             |
|                 | `RangeTabs`                                     | `value`, `onChange`, `options: string[]`                                                                                                    | Chọn khoảng thời gian (7d, 30d, 90d)                                                                                                                                                                                              |
|                 | `Leaderboard`                                   | `items: Array<{ name, sub?, value }>`, `unit`                                                                                               | Bảng xếp hạng có thanh                                                                                                                                                                                                            |
|                 | `ActivityFeed`                                  | `items: Array<{ id, text, time }>`                                                                                                          | Dòng hoạt động                                                                                                                                                                                                                    |
| Nội dung KPA    | `MarkdownReader`                                | Props của `<article>`                                                                                                                       | Cột đọc 720px cho wiki; tiêu đề, bảng, mã, danh sách đã có style                                                                                                                                                                  |
|                 | `WikiLink`                                      | `children`, `onClick?`, `missing?`                                                                                                          | `[[liên kết]]`; `missing` gạch chân đứt                                                                                                                                                                                           |
|                 | `Callout`                                       | `children`                                                                                                                                  | Khối chú ý nền nhạt, viền trái                                                                                                                                                                                                    |
|                 | `CitationChip`                                  | `n`, `active?`, `onClick?`                                                                                                                  | Số trích dẫn `[n]` trong câu trả lời; bấm mở panel nguồn                                                                                                                                                                          |
|                 | `WikiTree`                                      | `pages: Array<{ id, title, kind }>`, `activeId?`, `onSelect`                                                                                | Cây trang theo loại, có ô tìm. Dữ liệu vào bằng props                                                                                                                                                                             |
|                 | `CatalogCard`                                   | `icon`, `kind`, `name`, `description`, `installed?`, `onToggle?`                                                                            | Thẻ plugin, MCP, skill                                                                                                                                                                                                            |
|                 | `CodeBlock`                                     | `children: string`                                                                                                                          | Khối mã nền `rail`                                                                                                                                                                                                                |
|                 | `GraphCanvas`                                   | `nodes`, `edges`, `selectedId?`, `onSelect?`, `title?`                                                                                      | Đồ thị SVG: bố cục lực đẩy (`lib/graph-layout.ts`), bộ lọc theo loại, chú giải có số lượng, kéo và zoom, làm mờ nút không liên quan. Trang `/graph` ngoài app để trống cho người phụ trách, không dùng chung code với bản mẫu này |

### 4.4 Component cho các chức năng mở rộng

Component dùng chung nhận dữ liệu và callback qua props; feature giữ việc gọi API, SSE, upload và kiểm tra quyền. Không đưa logic nghiệp vụ vào UI kit.

| Component              | API chính                                                                                                                                                                                                                                                                           | Ví dụ                 |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `Combobox` (`ui/`)     | `label`, `options`, `value`, `onChange`; tìm kiếm, bàn phím, option disabled, `loading`, `error`                                                                                                                                                                                    | `/design/collections` |
| `MultiSelect` (`ui/`)  | Cùng mẫu chọn; `value: string[]`, `onChange`; chọn nhiều và giữ lựa chọn khi lọc                                                                                                                                                                                                    | `/design/collections` |
| `FilterBar`            | `query`, `onQueryChange`, `filters`, `onRemoveFilter`, `onClear`, `children`                                                                                                                                                                                                        | `/design/collections` |
| `Pagination`           | `page` bắt đầu từ 1, `pageSize`, `total`, `onPageChange`, `onPageSizeChange?`                                                                                                                                                                                                       | `/design/collections` |
| `DataTable<T>`         | `rows`, `columns`, `getRowId`, `getRowLabel?`; sort, selection và pagination đều controlled; `loading`, `error`, `onRetry`, `actions?`                                                                                                                                              | `/design/collections` |
| `ResourcePicker`       | `resources`, `selectedIds`, `onSelectionChange`, `maxSelected?`, `loading`, `error`; tìm kiếm và chọn các mục đang hiển thị                                                                                                                                                         | `/design/collections` |
| `SearchResultItem`     | `title`, `snippet?`, `meta?`, `leading?`, `selected`, `disabled`, `onSelect`                                                                                                                                                                                                        | `/design/collections` |
| `FileDropzone`         | `onFiles`, `onReject?`, `accept`, `maxBytes`, `maxFiles`, `disabled`; kiểm tra giống nhau cho chọn file và kéo thả                                                                                                                                                                  | `/design/files`       |
| `UploadQueueItem`      | `name`, `size`, `status`, `progress?`, `error?`; callback retry/cancel/remove/preview tùy trạng thái                                                                                                                                                                                | `/design/files`       |
| `FilePreview`          | `name`, `src?`, `kind`, `text?`, `loading`, `error`, `onRetry`, `toolbar?`; image/PDF/video/audio/text và fallback                                                                                                                                                                  | `/design/files`       |
| `ProcessStatusBadge`   | `status`: `queued`, `running`, `completed`, `failed`, `cancelled`; `label?`                                                                                                                                                                                                         | `/design/files`       |
| `JobProgress`          | `title`, `status`, `progress?`, `steps?`, `error?`, `actions?`; bỏ progress khi chưa biết tỷ lệ                                                                                                                                                                                     | `/design/files`       |
| `ConfirmDialog`        | Controlled `open`, `onOpenChange`; `title`, `description`, `onConfirm`, `destructive`, `pending`, `error`; đợi callback async, giữ mở nếu thất bại                                                                                                                                  | `/design/workflows`   |
| `UnsavedChangesDialog` | Controlled `open`, `onOpenChange`, `onDiscard`, `onSave?`, `pending`, `error`                                                                                                                                                                                                       | `/design/workflows`   |
| `CopyButton`           | `value`, `label`, `disabled`; thông báo khi clipboard thành công hoặc bị chặn                                                                                                                                                                                                       | `/design/workflows`   |
| `SecretReveal`         | `value`, `label`, `revealOnce`, `secretId`; bật `revealOnce` bắt buộc có ID ổn định; đổi value/ID sẽ che lại, không phục hồi Reveal khi quay về giá trị cũ; token đã Hide không mở lại trong cùng view                                                                              | `/design/workflows`   |
| `FormField<T>`         | `control`, `name`, `label`, `hint`, `render`; ghép `react-hook-form` và `Field`; schema `zod`/resolver do form cung cấp                                                                                                                                                             | `/design/workflows`   |
| `UsageMeter`           | `label`, `used`, `limit?`, `unit?`, `warningAt?`; bỏ/null limit là không giới hạn, 0 là không có quota                                                                                                                                                                              | `/design/workflows`   |
| `OtpInput`             | `value`, `onChange`, `length?` (mặc định 6), `invalid?`, `disabled?`, `label?`; gõ tự nhảy ô, dán cả mã, Backspace lùi; không đặt trong `Field`                                                                                                                                     | `/design/workflows`   |
| `MemberRow`            | `name`, `email`, `role`: `owner`, `editor`, `viewer`; `pending?`, `isYou?`, `onRoleChange?`, `onRemove?`; đặt trong `<ul>`; Owner không đổi được vai trò                                                                                                                            | `/design/workflows`   |
| `SlideCanvas`          | `slide`, `index`, `total`, `className?`, `onCitationClick?`, `hideFooter?`; khung 16:9 vẽ theo đơn vị của khung chứa nên dùng được cho ảnh thu nhỏ và toàn màn hình; nằm ở `features/generation/`                                                                                   | `/design/files`       |
| `VideoPlayer`          | `title`, `durationSec`, `cues` (`{start, end, text}[]`), `src?`, `onTimeUpdate?(time)`, `ref?` (prop kiểu React 19, có `seekTo(time, play?)`); không có `src` thì mô phỏng phát từ props, có `src` thì dùng `<video controls>`; phụ đề ở hàng riêng dưới nút Play và có nút bật/tắt | `/design/files`       |

Các phần mở rộng của kit:

- `Field` sinh id và nối label/hint/error cho `Input`, `Textarea`, `SelectTrigger`, `TagInput`, `Combobox`/`MultiSelect`. Có id riêng thì đặt `htmlFor` khớp id; mỗi Field chỉ chứa một control chính. `aria-describedby` được gộp với mô tả của caller.
- `StatusBadge` giữ API và tên trạng thái nguồn cũ, dùng `ProcessStatusBadge` để thống nhất hiển thị.
- `ApiKeyRow` ghép `SecretReveal` và `CopyButton`, có thêm `scope`, `expiresLabel`, `revealOnce`, `secretId`. Bật `revealOnce` bắt buộc truyền `secretId`; wrapper giữ cùng ID khi chuyển token. Chỉ hiện Revoke khi truyền callback.
- `SidePanel` nhận `actions` để đặt hành động ở footer cho desktop và dialog trên màn hình nhỏ.
- `DialogContent` có `closeDisabled` cho callback đang chạy và giới hạn chiều cao; `Progress` hỗ trợ `value={null}` khi chưa biết tỷ lệ.

Quy tắc tích hợp:

1. `DataTable` chỉ hiển thị trang dữ liệu được truyền vào, không tự sort hoặc slice dữ liệu; feature xử lý request phân trang/sort. Chọn tất cả chỉ áp dụng cho trang hiện tại và giữ các id từ trang khác. Bảng rộng có cuộn ngang có chủ đích; không ép nhãn cột xuống nhiều dòng.
2. `FileDropzone.maxFiles` áp dụng cho một lượt chọn/thả. Feature trừ số file đã có nếu giới hạn cả hàng đợi. Component không upload file và không kiểm tra thay cho backend.
3. `FilePreview` không tự fetch hay cấp URL. Feature truyền URL hợp lệ còn hạn và dọn object URL khi bỏ file; text render dưới dạng văn bản. Renderer không hỗ trợ thì dùng fallback và download. PDF dùng iframe sandbox; trình duyệt không hỗ trợ xem trực tiếp thì mở qua Download.
4. `JobProgress` chỉ trình bày trạng thái từ feature; không quản lý kết nối SSE, retry hay cancel job.
5. `UnsavedChangesDialog` không tự chặn router. Feature mở dialog từ navigation blocker khi có thay đổi chưa lưu; `onOpenChange(false)` ở Keep editing/Close/Escape giữ người dùng ở trang hiện tại. Chỉ `onSave` thành công hoặc `onDiscard` mới tiếp tục điều hướng.
6. `SecretReveal.revealOnce` là hành vi trong view, không phải cơ chế bảo vệ dữ liệu. Truyền `secretId` ổn định và riêng cho từng token được cấp; không dùng secret thô, nhãn hiển thị hoặc index của hàng làm ID. Component chỉ ghi nhớ tập ID đã Hide trong vòng đời instance: A đã Hide vẫn không mở lại khi chuyển A → B → A, kể cả hai token có cùng chuỗi giả. Mỗi lần đổi value/ID/chế độ đều che lại trước khi React commit. Sau khi unmount, feature phải loại secret khỏi state/cache hoặc giữ trạng thái đã hủy ở cấp cha nếu cần tồn tại qua các view; server không gửi lại secret đã cấp. Không lưu token demo thành credential thật.
7. Chạy `npm test`, `npm run test:ui`, `npm run lint`, `npm run build` khi thay đổi component; bộ test trình duyệt có các trang catalog mới ở năm kích thước màn hình.

## 5. Mẫu bố cục

### 5.1 Khung ứng dụng

`RootLayout` dùng chiều cao `h-dvh`: `AppRail` rộng 72px bên trái; cột còn lại có `WorkspaceTopbar` và `<Outlet />`. Topbar có hai workspace mẫu (Personal, Team), giữ lựa chọn khi điều hướng client trong shell; tải lại trang sẽ về Personal. Mục rail: Chat, Wiki, Graph, Sources, Study, Studio, Admin. Chân rail: `ThemeToggle`, liên kết `/design`, Settings, Account. Trang tự cuộn bên trong (`overflow-y-auto`).

| Component shell     | Props               | Ví dụ                |
| ------------------- | ------------------- | -------------------- |
| `WorkspaceTopbar`   | `value`, `onChange` | `/design/patterns`   |
| `ResponsiveSidebar` | `title`, `children` | `/design/navigation` |

Dưới 1280px, `ResponsiveSidebar` thay sidebar bằng nút mở dialog, giữ focus và đóng bằng Escape; điều hướng sang route khác sẽ đóng dialog. `SidePanel` có `onClose` mở dưới dạng dialog ở cùng breakpoint; panel mẫu không có `onClose` vẫn nằm trong bố cục. Ở desktop, sidebar và panel nằm cạnh nội dung. Chat mở citation khi bấm chip; Wiki mở Links khi bấm nút. Nội dung nút giữ nguyên một dòng, nhóm hành động được xuống hàng để không đè vùng đọc. Các trang `/design`, Sources, Study, Studio, Admin, Store dùng chung mẫu thu gọn.

### 5.2 Độ rộng nội dung

| Loại trang              | Container                                                |
| ----------------------- | -------------------------------------------------------- |
| Đọc, chat, cài đặt      | `mx-auto max-w-[720px]`                                  |
| Danh sách, thẻ, landing | `mx-auto max-w-[1100px]`                                 |
| Trang mẫu `/design`     | `mx-auto max-w-[1000px] p-8` (`DocPage`)                 |
| Soạn thảo hai cột       | Toàn chiều rộng, `EditorColumns` tự chia hai cột từ `lg` |

Riêng trang đọc `/wiki` dùng toàn chiều rộng còn lại, không giữ cột 720px căn giữa. Vùng nội dung dùng `p-4 sm:p-6` để thẳng hàng với `EditorHeader`; feature ghi đè độ rộng của article tại container trang, không đổi `MarkdownReader` dùng chung.

### 5.3 Trang nội dung thường

`PageHeader` ở trên, các khối cách nhau `gap-8`. Danh sách dùng `ListRow` hoặc `Table`; lưới thẻ dùng `Card` hoặc `CatalogCard`; chưa có dữ liệu dùng `EmptyState`. Mỗi trang đúng một nút `primary`, đặt ở `actions` của `PageHeader`.

### 5.4 Wiki

Ba vùng: `WikiTree` (rộng 256px) trái, `MarkdownReader` giữa, `SidePanel` phải (liên kết, được nhắc ở). Trang được chọn qua WikiTree, ID nằm ở query `page`. Nội dung đọc mở rộng theo vùng còn lại và thu lại khi panel Links mở; metadata và tiêu đề đầu tiên cách nhau `gap-4`.

### 5.5 Chat có trích dẫn

Cột 720px. Tin nhắn người dùng: nền `ink`, chữ `ink-foreground`, căn phải. Trả lời AI: không nền. Trích dẫn là `CitationChip` nằm trong câu; bấm thì mở `SidePanel` hiện nguồn và đoạn trích.

### 5.6 Cài đặt

`PageHeader` + các `SettingsSection`, mỗi hàng là `SettingRow`. Hành động nguy hiểm (xóa tài khoản) ở nhóm riêng cuối trang, nút `danger`.

### 5.7 Dashboard

Từ trên xuống: `StatCard` hoặc `KpiCard` (lưới 3 cột), rồi `ChartCard` (lưới 2 cột), rồi `Leaderboard` và `ActivityFeed`. `RangeTabs` đặt ở `actions` của `PageHeader` và điều khiển dữ liệu các biểu đồ.

### 5.8 Trang lỗi, trống, đăng nhập

Trang lỗi toàn màn hình dùng `ErrorState` (không `compact`). `/403` hiển thị `ForbiddenPage`, `/500` hiển thị `ServerErrorPage`, `*` giữ `NotFoundPage`. Đây là trang mẫu có URL để kiểm tra hiển thị, chưa nối xử lý lỗi API. Đăng nhập, đăng ký, quên mật khẩu dùng `AuthLayout` bọc `LoginForm` và các form tương tự.

### 5.9 Trang `/design`

Layout riêng (`DesignLayout`): sidebar 256px + vùng nội dung, tách hoàn toàn khỏi rail của app. Hai nhóm:

| Nhóm     | Trang           | Chứa                                                                                            |
| -------- | --------------- | ----------------------------------------------------------------------------------------------- |
| Basics   | Colors          | Ô màu token                                                                                     |
|          | Buttons & forms | Button, ô nhập, lựa chọn                                                                        |
|          | Navigation      | Tabs, SidebarNav, DropdownMenu, Accordion, CollapsibleSection                                   |
|          | Data display    | Badge, Avatar, Tile, ListRow, Card, KeyValue, Table, CodeBlock                                  |
|          | Feedback        | Alert, Progress, Skeleton, Toast, Dialog, Tooltip, EmptyState, ErrorState                       |
| Composed | Dashboard       | StatCard, KpiCard, biểu đồ, Leaderboard, ActivityFeed                                           |
|          | Graph           | GraphCanvas (đồ thị, bộ lọc, chú giải) và bảng props                                            |
|          | KPA components  | Logo, CitationChip, StatusBadge, Markdown, WikiTree, SidePanel, CatalogCard, ApiKeyRow          |
|          | Form patterns   | SettingRow, LoginForm, bố cục soạn thảo                                                         |
|          | Collections     | Combobox, MultiSelect, FilterBar, DataTable, Pagination, ResourcePicker, SearchResultItem       |
|          | Files & jobs    | FileDropzone, UploadQueueItem, FilePreview, ProcessStatusBadge, JobProgress                     |
|          | Actions & forms | ConfirmDialog, UnsavedChangesDialog, FormField, CopyButton, SecretReveal, ApiKeyRow, UsageMeter |

Trang trong `/design` dùng `DocPage` và `Block` (`features/design/pages/Block.tsx`). Demo không được dùng router thật.

## 6. Hành vi và truy cập

`ContentState` (`components/shared/content-state.tsx`) ghép `Skeleton`, `EmptyState` và `Alert` cho vùng nội dung. Props: `state` (`loading`, `empty`, `error`, hoặc giá trị khác để hiển thị `children`), `emptyTitle`, `emptyDescription`, `onRetry`, `children`. Ví dụ tương tác tại `/design/feedback`. Component nhận trạng thái qua props, không tự tải dữ liệu hoặc đọc URL.

### 6.1 Trạng thái

Mọi phần tử tương tác có đủ: thường, hover, focus, tắt. Ô nhập thêm trạng thái lỗi (qua `Field` `error`). Danh sách có trạng thái tải (`Skeleton`), trống (`EmptyState`) và lỗi (`Alert` hoặc `ErrorState`).

### 6.2 Focus và bàn phím

Focus hiện bằng `focus-visible:ring-2 focus-visible:ring-ring/40` hoặc vòng mặc định của `index.css`. Không xóa outline mà không thay thế. Mọi thứ bấm được phải là `<button>` hoặc `<a>`, không dùng `<div onClick>`. Không lồng `<button>` trong `<button>`.

### 6.3 Truy cập

| Quy tắc           | Cách làm                                                          |
| ----------------- | ----------------------------------------------------------------- |
| Không dựa vào màu | Trạng thái luôn có icon hoặc chữ (`StatusBadge`, `Alert`)         |
| Nút chỉ có icon   | Có `aria-label`, nên bọc `Tooltip`                                |
| Tiêu đề           | Mỗi trang một `<h1>` (qua `PageHeader` hoặc `ErrorState`)         |
| Giảm chuyển động  | `index.css` đã tắt animation khi `prefers-reduced-motion`         |
| Tương phản        | Chữ thường tối thiểu 4.5:1 ở cả hai chế độ                        |
| Thông báo         | Dùng `toast` từ `sonner` cho kết quả hành động; tự tắt sau 4 giây |

### 6.4 Trang trống cho người phụ trách

Trang chưa làm dùng `ScaffoldPage` (mục 4.3) và nằm trong thư mục feature của người phụ trách. Danh sách trang, người làm, doc luồng và component còn thiếu: [mock-ui-ownership.md](mock-ui-ownership.md). `GraphCanvas` tại `/design/graph` giữ vai trò bản mẫu S05; `/graph` triển khai canvas riêng trong feature, tái dùng `layoutGraph` và component S05 cho bộ lọc, nút và panel. Luồng Wiki/Graph được mô tả tại [wiki-graph.md](wiki-graph.md).

## 7. Thêm component mới

1. Kiểm tra mục 4: đã có thì dùng hoặc mở rộng bằng prop, không viết cái thứ hai.
2. Chọn chỗ: không biết nghiệp vụ → `ui/`; ghép từ `ui/` và dùng nhiều trang → `shared/`; chỉ một domain dùng → thư mục domain.
3. Một component chính mỗi file, tên `kebab-case.tsx`, props có kiểu rõ ràng, không `any`.
4. Biến thể dùng `cva` (`class-variance-authority`); gộp class bằng `cn` (import `cn`).
5. Chỉ dùng class token (mục 3). Không `style` trừ giá trị tính toán (độ rộng thanh, màu theo dữ liệu).
6. Dữ liệu vào bằng props. Không import `mocks/` hay `features/`.
7. Thêm một ví dụ vào trang `/design` phù hợp (mục 5.9) và một dòng vào bảng mục 4.
8. Có logic (state, tính toán) thì thêm test `*.test.tsx` cạnh file.

## 8. Cấm và nên

| Cấm                                                                                                                                                                                                        | Làm thay vào                                                                        |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Mã màu `#...`, `rgb()`, màu mặc định Tailwind (`blue-600`, `gray-500`, `bg-white`, `text-black`). Ngoại lệ duy nhất: `text-white` cho icon trên nền `type-*` (`Tile`), vì màu loại giống nhau ở hai chế độ | Class token: `bg-primary`, `text-muted-foreground`, `text-primary-foreground`       |
| `dark:` trong component                                                                                                                                                                                    | Token tự đổi theo chế độ                                                            |
| Kích thước rời (`w-[317px]`, `text-[15px]`)                                                                                                                                                                | Thang Tailwind. Giá trị cố định có lý do (cột đọc 720px, rail 72px) thì ghi ở mục 5 |
| Bóng, bo góc tự chế                                                                                                                                                                                        | `shadow-card`, `shadow-overlay`, `rounded-*` ở mục 3.5                              |
| Nhiều nút `primary` trong một màn hình                                                                                                                                                                     | Một `primary`, còn lại `outline` hoặc `ghost`                                       |
| Icon lucide trực tiếp với `size`                                                                                                                                                                           | `<Icon icon={...} size="..." />`                                                    |
| Tự viết nhãn + ô nhập                                                                                                                                                                                      | `Field`                                                                             |
| Tự viết trạng thái trống, trang lỗi                                                                                                                                                                        | `EmptyState`, `ErrorState`                                                          |
| `<div onClick>`, nút lồng nút                                                                                                                                                                              | `<button>`, tách vùng bấm khỏi `trailing` như `ListRow`                             |
| Chữ giao diện tiếng Việt trong code                                                                                                                                                                        | Tiếng Anh ngắn gọn (trừ tùy chọn ngôn ngữ)                                          |
| Comment dài trong code                                                                                                                                                                                     | Comment ngắn bằng tiếng Anh, chỉ khi lý do không thấy qua code                      |
| Import `mocks/` hoặc `features/` từ `components/`                                                                                                                                                          | Truyền dữ liệu bằng props                                                           |
| Dùng `localStorage` hoặc `classList` trực tiếp cho theme                                                                                                                                                   | `useTheme()`                                                                        |
| Demo trong `/design` dùng `NavLink` thật                                                                                                                                                                   | `SidebarNav` chế độ điều khiển                                                      |

## 9. Việc còn mở

| Việc                                                                                       | Điều kiện                                                |
| ------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| Graph lớn (hàng trăm nút): thay bố cục lực đẩy hiện tại bằng thư viện chuyên dụng          | Khi số nút vượt khoảng 150 hoặc cần bố cục chạy trên GPU |
| Trang Sources thật                                                                         | Người phụ trách task Nguồn                               |
| Form dùng `react-hook-form` + `zod` (`coding-rules.md` mục 5); `LoginForm` còn tự kiểm tra | Khi nối API đăng nhập                                    |
| Màu `type-*` chưa kiểm tương phản chữ trắng trên `type-overview` (vàng)                    | Duyệt khi làm graph                                      |
| Chế độ tối: kiểm từng trang, nhất là graph và wiki                                         | Trước khi demo                                           |
| Test cho các component chưa có                                                             | Bổ sung theo task dùng component đó                      |
