# Quy tắc đặt tên tài liệu trên Drive

| Thông tin        | Nội dung       |
| ---------------- | -------------- |
| Người làm docs   | Từ Phúc Nguyên |
| Version hiện tại | 2              |

| Version | Người làm docs | Thay đổi                                                                                     |
| ------- | -------------- | -------------------------------------------------------------------------------------------- |
| 1       | Từ Phúc Nguyên | Bản đầu                                                                                      |
| 2       | Từ Phúc Nguyên | Thư mục con ghi rõ mã và nghĩa (`SRS-Yeu-Cau`...), có ở cả `01-Tai-Lieu-FPT` và `99-Luu-Tru` |

## 1. Phạm vi: cái gì nằm ở đâu

| Loại tài liệu                                       | Nơi lưu                   | Ghi chú                          |
| --------------------------------------------------- | ------------------------- | -------------------------------- |
| Tri thức (kiến trúc, quy tắc, nghiên cứu)           | GitHub, `docs/` (file md) | Đọc và review qua PR             |
| Tài liệu công việc theo task                        | GitHub, `docs/work/`      | Tên `<jira-key>-<slug>.md`       |
| Tài liệu nộp giảng viên/mentor (SRS, SDS, báo cáo…) | **Drive**                 | Áp dụng toàn bộ quy tắc dưới đây |

Khi task Jira yêu cầu tài liệu: viết trên GitHub, và nếu có bản nộp trên Drive thì dán link Drive
vào comment/Evidence của task (khi cần).

## 2. Cấu trúc tên file

`<Mã>_<Tên-Tài-Liệu>_v<N>.<đuôi>`

| Phần             | Quy tắc                                                                     | Ví dụ                     |
| ---------------- | --------------------------------------------------------------------------- | ------------------------- |
| `<Mã>`           | `KPA-<Loại>-<Số 2 chữ số>`, loại viết hoa, mỗi loại đánh số riêng           | `KPA-SRS-01`              |
| `<Tên-Tài-Liệu>` | Viết hoa chữ cái đầu mỗi từ, nối bằng `-`, không dấu, không khoảng trắng    | `Dac-Ta-Yeu-Cau-Phan-Mem` |
| `v<N>`           | Số nguyên tăng dần: `v1`, `v2`, `v3`. Không dùng "final", "moi", "ban-cuoi" | `v2`                      |
| `<đuôi>`         | Giữ nguyên đuôi file                                                        | `.docx`                   |

## 3. Mã loại tài liệu

| Mã     | Loại                                 | Ví dụ tên file                               |
| ------ | ------------------------------------ | -------------------------------------------- |
| `SRS`  | Đặc tả yêu cầu phần mềm              | `KPA-SRS-01_Dac-Ta-Yeu-Cau-Phan-Mem_v1.docx` |
| `SDS`  | Thiết kế hệ thống (gồm HLD, LLD, DB) | `KPA-SDS-01_Thiet-Ke-He-Thong_v2.docx`       |
| `PMP`  | Kế hoạch quản lý dự án               | `KPA-PMP-01_Ke-Hoach-Quan-Ly-Du-An_v1.docx`  |
| `TEST` | Tài liệu kiểm thử                    | `KPA-TEST-01_Ke-Hoach-Kiem-Thu_v1.docx`      |
| `UG`   | Hướng dẫn sử dụng                    | `KPA-UG-01_Huong-Dan-Su-Dung_v1.pdf`         |
| `MTG`  | Biên bản họp nộp mentor (nếu có)     | `KPA-MTG-01_Hop-Sprint-0_v1.docx`            |

Thêm loại mới: ghi vào bảng này trước, không tự đặt mã.

## 4. Thư mục trên Drive

| Thư mục           | Chứa                                                                     |
| ----------------- | ------------------------------------------------------------------------ |
| `01-Tai-Lieu-FPT` | Tài liệu nộp giảng viên/mentor, mỗi loại một thư mục con (bảng bên dưới) |
| `02-Meeting`      | Biên bản họp                                                             |
| `99-Luu-Tru`      | Các version cũ. Khi ra `v2`, chuyển `v1` vào đây, không xóa              |

**Thư mục con của `01-Tai-Lieu-FPT` và `99-Luu-Tru`** (cùng tên ở cả hai nơi): tên thư mục là mã loại + nghĩa, để người mới không phải nhớ mã.

| Thư mục         | Mã trong tên file | Chứa                             |
| --------------- | ----------------- | -------------------------------- |
| `SRS-Yeu-Cau`   | `SRS`             | Đặc tả yêu cầu phần mềm          |
| `SDS-Thiet-Ke`  | `SDS`             | Thiết kế hệ thống (HLD, LLD, DB) |
| `PMP-Ke-Hoach`  | `PMP`             | Kế hoạch quản lý dự án           |
| `TEST-Kiem-Thu` | `TEST`            | Tài liệu kiểm thử                |
| `UG-Huong-Dan`  | `UG`              | Hướng dẫn sử dụng                |

Biên bản họp (`MTG`) nằm ở `02-Meeting`, không có thư mục con.

## 5. Đúng và sai

| Sai                         | Đúng                                         | Lý do                                |
| --------------------------- | -------------------------------------------- | ------------------------------------ |
| `SRS final.docx`            | `KPA-SRS-01_Dac-Ta-Yeu-Cau-Phan-Mem_v3.docx` | Có mã, tên, version                  |
| `Bao cao moi nhat (2).docx` | `KPA-PMP-01_Ke-Hoach-Quan-Ly-Du-An_v2.docx`  | Không khoảng trắng, không "mới nhất" |
| `kpa-srs-01_dac-ta_v1.docx` | `KPA-SRS-01_Dac-Ta-Yeu-Cau-Phan-Mem_v1.docx` | Viết hoa chữ đầu mỗi từ              |
| `KPA-SRS-01_Đặc-Tả_v1.docx` | `KPA-SRS-01_Dac-Ta-Yeu-Cau-Phan-Mem_v1.docx` | Không dấu                            |

## 6. Việc còn mở

- Biên bản họp (`MTG`, thư mục `02-Meeting`) giữ trên Drive hay chuyển sang GitHub: chưa chốt.
