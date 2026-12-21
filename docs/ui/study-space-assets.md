# Ảnh bìa Study Space

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-310](https://bro73.atlassian.net/browse/SCRUM-310) |
| Người làm | Phạm Đăng Khoa |
| Ngày tạo | 2026-12-21 |
| Công cụ | `imagegen` tích hợp, tạo ảnh mới; không dùng CLI/API riêng |

Ba ảnh tạo riêng theo yêu cầu chủ task, không dùng ảnh đầu vào hay ảnh tải từ nguồn bên ngoài. Ảnh không có logo, chữ hoặc watermark. Thay toàn bộ năm ảnh tạm của khung tham khảo #38 trong `apps/web/public/study/`.

| File | Chủ đề |
|---|---|
| `cover-generalization.png` | Điểm dữ liệu và ranh giới phân loại |
| `cover-learning-curve.png` | Đường cong học |
| `cover-validation.png` | Các lớp kiểm định |

Ảnh chỉ minh họa chủ đề, không phải biểu đồ để diễn giải số liệu. `CoverImage` chọn ảnh ổn định theo ID, dùng `object-cover` và tải trì hoãn. Ảnh do người học tải lên chỉ giữ trong phiên; giao diện nhắc chọn ảnh có quyền sử dụng.

## Prompt tạo ảnh

### Generalization

```text
Use case: stylized-concept. Asset: wide landscape learning-path cover for KnowPath AI learning app. Original editorial 3D paper sculpture illustration of machine learning generalization: small cobalt blue spheres and violet cuboids arranged into two distinct clusters on a pale slate-blue matte surface, one thin sweeping translucent dividing plane, soft studio light, tactile ceramic and paper, precise clean composition, generous margins, sophisticated educational atmosphere. Landscape 3:2. No text, no letters, no logos, no watermark. This is decorative art, not an accurate chart.
```

### Learning curve

```text
Use case: stylized-concept. Asset: wide landscape learning-path cover for KnowPath AI, matching a series of tactile ceramic and paper educational illustrations in cobalt, pale slate-blue and restrained violet. Original editorial 3D sculpture of an elegant smooth cobalt learning curve rising across a grid of frosted glass tiles, a few small spherical data points, soft ambient light, clean precise geometry, generous margins. Landscape 3:2. No text, no letters, no logos, no watermark. Decorative art rather than a chart.
```

### Validation

```text
Use case: stylized-concept. Asset: wide landscape learning-path cover for KnowPath AI, matching a tactile ceramic and paper educational illustration series. Original editorial 3D sculpture of cross-validation: five parallel rows of small rounded tiles in pale slate-blue, one cobalt tile at a different diagonal position in each row, violet accent edges, quiet soft studio light and subtle shadows on matte pale blue surface. Elegant clean geometry and generous margins. Landscape 3:2. No text, no letters, no logos, no watermark. Decorative art rather than scientific data.
```
