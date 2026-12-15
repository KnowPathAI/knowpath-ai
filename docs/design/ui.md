# Hướng dẫn dùng UI chung

## 1. Phạm vi và điểm bắt đầu

Bộ UI chung của SCRUM-299 nằm trong `apps/web`. Các module dùng cùng token, primitive shadcn/ui và app shell; không sao chép layout hoặc tự định nghĩa bảng màu cho từng màn hình.

| Điểm vào               | Nội dung                                                                                 |
| ---------------------- | ---------------------------------------------------------------------------------------- |
| `/design`              | Showcase màu, typography, button, input, dialog, table, tabs, trạng thái, form và motion |
| `/design-system`       | Chuyển hướng tương thích về `/design`                                                    |
| `/`                    | Landing và nút vào demo Learner                                                          |
| `/app/w/ml/overview`   | Workspace mẫu Machine Learning                                                           |
| `/app/w/ds/overview`   | Workspace mẫu Data Structures                                                            |
| `/admin/monitoring`    | Shell Admin; chọn vai trò Demo Admin trước khi mở                                        |
| `/403`, `/404`, `/500` | Trang lỗi dùng chung; `/410` minh họa link chia sẻ đã thu hồi                            |

Cài và chạy từ thư mục frontend:

```sh
cd apps/web
npm ci
npm run dev
```

Mock không cần backend hoặc `.env`. Frontend thật sau này vẫn gọi core qua `src/lib/http/axios-client.ts`; không gọi thẳng service AI. `AuthProvider` và các helper HTTP của repository được giữ lại, tách với vai trò demo trong bộ nhớ.

## 2. Cấu trúc và ranh giới

| Vị trí                                     | Trách nhiệm                                                                   |
| ------------------------------------------ | ----------------------------------------------------------------------------- |
| `src/styles/tokens.css`                    | Token semantic sáng/tối và ánh xạ Tailwind v4 CSS-first                       |
| `src/index.css`                            | Font local, typography, spacing/layout dùng chung, focus và reduced-motion    |
| `src/components/ui/`                       | Source primitive shadcn/Radix, giữ cách tổ chức chuẩn của thư viện            |
| `src/components/shared/`                   | Mỗi component ghép có file kebab-case riêng; tái sử dụng giữa các feature     |
| `src/components/motion/`                   | ScrollScene, AnimationPlayer, SVG fallback, lazy Lottie player                |
| `src/app/providers/`                       | Query, Auth, Theme, Locale, Tooltip và toast                                  |
| `src/app/router.tsx`                       | Nested public/learner/admin routes và lazy feature module                     |
| `src/app/guard.tsx`, `workspace-guard.tsx` | Guard vai trò demo và ID workspace                                            |
| `src/lib/navigation.ts`                    | Nhóm sidebar và đường dẫn; không để cấu hình điều hướng trong trang nghiệp vụ |
| `src/lib/form-schemas.ts`                  | Schema Zod và kiểu dữ liệu suy ra cho form mẫu                                |
| `src/i18n/index.ts`                        | Dictionary EN/VI có kiểu, dùng `useT()`                                       |
| `src/stores/demo.ts`                       | Preference giao diện, vai trò/quyền demo và phiên reset                       |
| `src/mocks/`                               | Fixture JSON, adapter Promise, query keys theo workspace và mô phỏng upload   |
| `src/features/<domain>/`                   | Các trang và component riêng của domain; tên component PascalCase.tsx         |

Các file `shared/common.ts`, `shared/preferences.ts`, `shared/shell.ts`, `app/guards.ts` và `motion/scroll-scene.ts` chỉ re-export để giữ import tương thích với source đã chuyển. Component thực tế nằm trong file riêng. Khi thêm code, ưu tiên import trực tiếp từ file cụ thể để làm rõ phụ thuộc.

## 3. Token, theme và typography

Không hardcode màu trong feature. Dùng `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, `text-primary-foreground` và `ring-ring`. Status dùng `success`, `warning`, `destructive`, `info`; mastery có nhãn và số đi kèm màu. Màu đồ thị, chart và sidebar cũng xuất phát từ token.

```tsx
<div className="rounded-xl border bg-card p-6 text-foreground">
  <p className="text-sm text-muted-foreground">Source details</p>
</div>
```

Ví dụ trên minh họa class; copy hiển thị trong sản phẩm phải đi qua translation key. Khoảng cách theo hệ 4px; radius 6/8/12/16px; body 14–16px; heading 24–34px; font Geist đóng gói local có dấu tiếng Việt. Không thêm CDN font khi chạy.

`ThemeProvider` mặc định theo hệ điều hành và lắng nghe thay đổi system theme. `ThemeSwitcher` có Light/Dark/System; bootstrap trong `index.html` áp theme sớm. `LocaleProvider` cập nhật `document.lang`; `LanguageSwitcher` đổi EN/VI không reload. Chỉ theme, locale và sidebar được lưu vào localStorage.

```tsx
import { ThemeSwitcher } from '@/components/shared/theme-switcher'
import { LanguageSwitcher } from '@/components/shared/language-switcher'
```

Muốn đổi palette hoặc spacing chung, sửa token/style layer, không sửa riêng từng trang. Inline style chỉ dùng khi thực sự cần tọa độ SVG hoặc giá trị động.

## 4. Primitive shadcn/ui

| Nhóm      | Component có sẵn                                                                      |
| --------- | ------------------------------------------------------------------------------------- |
| Nhập liệu | Input, Textarea, Label, Checkbox, RadioGroup, Switch, Select, Command/Combobox, Field |
| Hành động | Button với default/secondary/outline/ghost/destructive/link và nhiều kích thước       |
| Overlay   | Dialog, AlertDialog, Sheet, DropdownMenu, Popover, Tooltip                            |
| Cấu trúc  | Card, Table, Tabs, Accordion, Separator, Breadcrumb, Sidebar, ScrollArea              |
| Phản hồi  | Badge, Avatar, Skeleton, Progress; toast qua Sonner                                   |

```tsx
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

;<Button variant="outline" onClick={() => toast.info('Local preview')}>
  Preview
</Button>
```

Đây là ví dụ API của thư viện; khi đưa vào màn hình sản phẩm, thay copy bằng `useT()`. Muốn thêm primitive còn thiếu, dùng CLI theo `apps/web/components.json`, không dựng lại focus trap, menu hoặc select bằng div.

Lưu ý với Command: `CommandDialog` chứa dialog, còn nội dung tìm kiếm cần bọc bằng `<Command>`. Tham khảo `global-search-dialog.tsx` để có đầy đủ CommandInput/List/Group/Item. Các primitive có nhiều subcomponent liên quan vẫn nằm cùng file theo source shadcn.

## 5. Component ghép và props

| Component / file trong `shared/`                | Props chính                                                     | Khi dùng                                             |
| ----------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------- |
| PageHeader / `page-header.tsx`                  | `title`, `description?`, `actions?`                             | Đầu mọi trang feature                                |
| SectionHeader / `section-header.tsx`            | `title`, `action?`                                              | Tiêu đề một vùng nội dung                            |
| DataTable / `data-table.tsx`                    | `rows`, `columns`, `rowKey`                                     | Bảng generic, có container scroll ngang cục bộ       |
| EmptyState / `empty-state.tsx`                  | `action?`                                                       | Chưa có dữ liệu hoặc kết quả                         |
| LoadingState / `loading-state.tsx`              | Không bắt buộc props                                            | Skeleton và status khi đợi dữ liệu                   |
| ErrorState / `error-state.tsx`                  | `retry?`                                                        | Lỗi đọc dữ liệu trong trang                          |
| ErrorPage / `error-page.tsx`                    | `code?`: 403/404/410/500                                        | Lỗi route hoặc quyền demo                            |
| InlineAlert / `inline-alert.tsx`                | `children`                                                      | Thông báo trạng thái ngắn                            |
| StatusBadge / `status-badge.tsx`                | `status`                                                        | Nhãn PENDING/PARSING/INDEXED/FAILED có aria-live     |
| ConfirmDialog / `confirm-dialog.tsx`            | `open`, `onOpenChange`, `onConfirm`                             | Xác nhận xóa, không tự thực hiện nghiệp vụ           |
| EditDialog / `edit-dialog.tsx`                  | `open`, `onOpenChange`, `title`, `value`, `onSave`, `children?` | Form tên có validation; có thể chèn nội dung bổ sung |
| FormField / `form-field.tsx`                    | `id`, `label`, `description?`, `error?`, `children`             | Label, helper và lỗi của một trường                  |
| SplitPane / `split-pane.tsx`                    | `children`, `panel?`                                            | Nội dung và panel ngữ cảnh; xếp dọc khi hẹp          |
| CitationChip / `citation-chip.tsx`              | `source`, `onClick`                                             | Mở đoạn trích mẫu tương ứng                          |
| SourcePreviewPanel / `source-preview-panel.tsx` | `source`, `onClose`                                             | Xem đoạn mẫu; không phải trình đọc PDF/video         |
| MockFeaturePage / `mock-feature-page.tsx`       | `title` (translation key), `children?`                          | Scaffold rõ trạng thái chưa tích hợp                 |
| Choice / `choice.tsx`                           | Generic `value`, `options`, `label`, `onChange`                 | Select có kiểu và nhãn truy cập được                 |

Ví dụ thêm một màn hình dùng chung:

```tsx
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { useT } from '@/i18n'

export function Component() {
  const t = useT()
  return (
    <div className="page">
      <PageHeader title={t('sources')} description={t('sourcesBody')} />
      <EmptyState action={<Button disabled>{t('planned')}</Button>} />
    </div>
  )
}
```

Các ví dụ chưa có hành vi nghiệp vụ phải disabled hoặc ghi rõ planned; không báo thành công giả cho email, API key, export hay xử lý AI.

## 6. Form theo convention repository

Form dùng `react-hook-form` + `zod` + `zodResolver`; kiểu suy ra bằng `z.infer`. Không nhân đôi field value bằng cả React state và form state. `EditDialog`, form auth, form preferences và chat composer đã theo mẫu này. `FormExample` trên `/design` là mẫu tối thiểu để copy cấu trúc.

```tsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { nameFormSchema, type NameFormValues } from '@/lib/form-schemas'
import { FormField } from '@/components/shared/form-field'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useT } from '@/i18n'

export function ExampleForm() {
  const t = useT()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NameFormValues>({
    resolver: zodResolver(nameFormSchema(t('validation'))),
    defaultValues: { name: '' },
  })
  return (
    <form noValidate onSubmit={handleSubmit(({ name }) => console.info(name.length))}>
      <FormField id="example-name" label={t('name')} error={errors.name?.message}>
        <Input
          id="example-name"
          {...register('name')}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? 'example-name-error' : undefined}
        />
      </FormField>
      <Button type="submit">{t('save')}</Button>
    </form>
  )
}
```

`console.info(name.length)` chỉ minh họa callback nhận dữ liệu, không ghi nội dung người dùng vào log; thay bằng mutation của module khi tích hợp thật. Với helper text, tham chiếu `${id}-help`; với lỗi, tham chiếu `${id}-error`. Đặt `id` duy nhất nếu cùng trang có nhiều instance. State của file picker chỉ giữ metadata cục bộ; không đọc/tải file qua mạng trong demo.

## 7. App shell và routing

`RootLayout` dùng AppSidebar, AppTopbar, MobileNav và Outlet; PublicLayout dùng cùng Logo, Button và preference controls. Không bọc thêm sidebar/topbar trong feature. Sidebar desktop 248px, thu gọn 72px; dưới 1024px dùng Sheet và đóng khi chọn route. Bảng giữ scroll ngang trong container; SplitPane xếp dọc ở màn hình hẹp.

Thêm module bằng một lazy route ở `app/router.tsx` và một item trong `lib/navigation.ts`. Module route export `Component` theo API lazy của React Router. Dùng layout Learner/Admin đang có; guard nằm trước shell để Guest không mount tìm kiếm hoặc nội dung riêng tư. Thêm translation key cho label/breadcrumb trong `i18n/index.ts`.

`WorkspaceSwitcher` có `ml`, `ds` và tạo workspace trong phiên để minh họa context; không phải API quản lý workspace. Query key gồm `wid`; đổi workspace mở overview tương ứng. RoleSwitcher và PermissionSwitcher đều là control demo, không thay thế AuthProvider hoặc kiểm quyền backend. Owner-only surfaces được guard riêng; Viewer bị chặn mutation trong adapter mock.

Global search mở bằng Ctrl/Cmd+K, lọc tiêu đề fixture và điều hướng kết quả. NotificationMenu/UserMenu là component riêng để các module dùng chung điểm vào.

## 8. State mock và giới hạn tích hợp

Dữ liệu nguồn, chat, wiki, quiz và thông báo nằm trong TanStack Query memory cache. Fixture JSON bất biến; reset/refesh bỏ thay đổi nghiệp vụ. Upload chỉ mô phỏng trạng thái bằng timer do shell quản lý và hủy khi reset/unmount. Zustand giữ UI/session demo, không nhân đôi dữ liệu server.

Các route Sources → Chat → Wiki/Graph → Quiz là ví dụ sử dụng nền tảng UI đã chuyển từ source mock, không phải hoàn thành các story nghiệp vụ. Những trang auth, settings, studio, learner memory và admin operations vẫn có nhãn scaffold/planned.

Không có backend, đăng nhập thật, RAG/LLM, OCR, FSRS, MCP, email, SSE, upload mạng hoặc generation/export thật. Khi có API contract, thay adapter trong `mocks/service.ts` bằng API client gọi core, giữ query key theo workspace và đưa kiểm quyền về backend. Lỗi thật dùng `toApiError` theo convention.

## 9. Motion và accessibility

ScrollScene, AnimationPlayer và Pipeline có file riêng; barrel cũ chỉ giữ đường import tương thích. Landing dùng native scroll, một scene pin trên desktop, cleanup GSAP matchMedia và tôn trọng reduced-motion. App không pin chat/editor/bảng. Lottie player lazy-load, JSON local, chạy một lượt và pause ngoài viewport; reduced-motion dùng SVG tĩnh.

Giữ semantic landmarks, skip link, label, focus-visible và keyboard flow của Radix. Graph có danh sách thay thế thao tác bàn phím; trạng thái không chỉ phân biệt bằng màu. Mục tiêu responsive của S05 là desktop từ 1366px và tablet; source cũng giữ layout cho màn hình hẹp từ bản mock.

Phiên chuyển source này không chạy build, typecheck, unit test hay browser smoke theo yêu cầu. Chỉ có format/lint/commit-message hook và rà soát mã nguồn; không xem kết quả kiểm tra bản mock trước đây là kết quả của repository sau refactor. Khi được phép kiểm tra tiếp, dùng các script có sẵn trong `apps/web/package.json`.

Nguồn gốc asset xem [assets.md](assets.md).
