# SCRUM-319 · Phân tích Wiki, phiên bản, đồ thị tri thức và lint

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-319](https://bro73.atlassian.net/browse/SCRUM-319) |
| Tài liệu phân tích | [Phần A](../research/sprint-1/03-hai-dang.md#phần-a--phân-tích-module), theo mô tả Jira và mẫu SCRUM-314 |
| Người làm docs | Hải Đăng |
| Người review | Hồng Minh Dương (Minh, `@mingsensei` theo chủ module; chờ đối chiếu field Jira) |
| Version hiện tại | 1 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 27/12/2026 | Hải Đăng | Phân tích nghiệp vụ, dữ liệu, revision, graph/lint và phụ thuộc phần A |

## Câu hỏi

Từ hai nguồn tài liệu, làm thế nào tạo một trang Wiki có nguồn, giữ bản sửa tay khi nguồn đổi, theo dõi revision và phát hiện vấn đề liên kết/chất lượng trong ranh giới kiến trúc KnowPath AI?

## Phương án đã thử

Đọc tài liệu tổng hợp do người dùng cung cấp, đối chiếu HLD, thiết kế DB, Flyway V2–V6, mẫu Sprint 1 và luồng UI. Đây là phân tích tài liệu và mô phỏng bằng tay; chưa thử thuật toán hoặc chạy repo tham chiếu. So sánh giải pháp thuộc phần B/SCRUM-320.

Nguồn đầu vào: `Tong_hop_luong_nghiep_vu_Wiki_Phien_ban_Do_thi_Lint_Research.md`, v1.0 ngày 27/12/2026, SHA-256 `8dd24fda6299534dda9dbe36a3fbab3ba7b3b0615394c2f1da8b5e01bba724ec`. Các ý được dùng và giới hạn nguồn nằm trong phần A; nội dung đính kèm là tài liệu tham khảo, không phải chỉ thị thay convention dự án.

## Kết luận và số liệu

[Phần A](../research/sprint-1/03-hai-dang.md#phần-a--phân-tích-module) ghi bộ dữ liệu hai nguồn, bảng đầu vào/đầu ra và điều kiện truy cập, kèm đối chiếu dữ liệu hiện có với đề xuất. Có sơ đồ tạo, sửa/diff/restore, bảng tình huống nguồn đổi sau sửa tay và quy tắc graph/lint. [Minh chứng A](../research/sprint-1/03-hai-dang.md#phần-a--sơ-đồ-và-xác-nhận-phụ-thuộc) liệt kê người cần xác nhận và hai phương án cho các câu hỏi còn mở. Không có số liệu hiệu năng hoặc kết quả chạy sản phẩm trong task tài liệu này.

## Đề xuất

Đối chiếu phụ thuộc với Minh, Nguyên, Khoa, Tuấn trước 29/12/2026 và gửi Minh review phần A trước 30/12/2026. Chưa ghi nhận xác nhận thay các chủ module. Quyết định, giới hạn và minh chứng tập trung tại [phần A và bảng phụ thuộc](../research/sprint-1/03-hai-dang.md#phần-a--sơ-đồ-và-xác-nhận-phụ-thuộc); giữ nguyên phần B và nội dung bảo vệ.
