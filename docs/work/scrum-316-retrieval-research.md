# SCRUM-316 · Nghiên cứu truy xuất tiếng Việt

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-316](https://bro73.atlassian.net/browse/SCRUM-316) |
| Người làm docs | Dương Hồng Minh |
| Người review | Hải Đăng |
| Version hiện tại | 3 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 25/12/2026 | Dương Hồng Minh | So sánh thuật toán, tính tay bốn câu hỏi và chuẩn bị bảo vệ |
| 2 | 29/12/2026 | Dương Hồng Minh | Làm rõ nhãn thi chính thức của Q1, giữ nguyên truy vấn. Bổ sung quan hệ cha–con, phạm vi job và bước chấm lại sau RRF |
| 3 | 30/12/2026 | Dương Hồng Minh | Bổ sung nhận xét duyệt phần A theo [góp ý của Hải Đăng](https://github.com/KnowPathAI/knowpath-ai/pull/51#pullrequestreview-6555906343) và tách khỏi kết quả bảo vệ |

## Câu hỏi

Làm sao lấy đúng bằng chứng tiếng Việt khi người học hỏi bằng mã, diễn đạt khác tài liệu hoặc đã mất quyền đọc? [Phần B](../research/sprint-1/01-minh.md#phần-b--nghiên-cứu-và-đề-xuất) dùng lại S7 của SCRUM-315.

## Phương án đã thử

[Mô phỏng thủ công](../research/sprint-1/01-minh.md#phần-b--mô-phỏng-thủ-công) đối chiếu cửa sổ 6 từ với ba mục theo cấu trúc. Tính BM25, cosine và RRF trên cùng bốn câu. Đổi phạm vi sau khi ẩn nguồn. Việc chọn OCR, model và cross-encoder dựa trên tài liệu tham khảo, chưa chạy dịch vụ.

## Kết luận và số liệu

**Mô phỏng — chưa kiểm chứng thực nghiệm.** Trong ba câu có đáp án, BM25 tìm đúng ngay đầu 2/3, vector 1/3, RRF 3/3. Câu học phí thiếu bằng chứng dù hai nhánh đồng thuận. Vector do người viết giả định nên không dùng kết quả này để cam kết chất lượng.

Kiểm tra cục bộ bằng Python cho ra cùng thứ hạng ở bốn câu và cùng điểm RRF của Q1. Kiểm lại số cửa sổ và dung lượng vector minh họa. Mermaid 11 phân tích thành công hai sơ đồ. Kiểm tra bảng, liên kết nội bộ và `git diff --check origin/dev` đạt. Chưa có số đo độ trễ, chi phí thực hoặc kết quả chạy model.

## Kết quả review

Hải Đăng xác nhận nhãn Q1, cách tính BM25 và RRF, cùng cách phân biệt điểm giả định với điểm tính tay đã rõ. Đã đối chiếu [nhận xét của Nguyên trên PR #50](https://github.com/KnowPathAI/knowpath-ai/pull/50#pullrequestreview-6548009347) và cập nhật [mục kết quả bảo vệ](../research/sprint-1/01-minh.md#kết-quả-bảo-vệ). [PR #51](https://github.com/KnowPathAI/knowpath-ai/pull/51) còn chờ Hải Đăng chấm sau buổi bảo vệ.

## Đề xuất

Thử chia theo mục với trần 256 token, chồng tối đa 32 khi cắt mục dài, BGE-M3, BM25, RRF và cross-encoder. Đo trên tập nhãn độc lập trước khi quyết định dùng hai nhánh. Nếu chi phí vượt ngân sách thì đối chiếu E5 hoặc BM25. Đối chiếu với RRF riêng trên cùng ứng viên. Điểm chấm lại của Q1 chỉ để minh họa. Chờ xác nhận ngân sách, dữ liệu và cách gắn nhãn. [Kịch bản bảo vệ](../research/sprint-1/01-minh.md#bảo-vệ-cuối-sprint) dành 5 phút cho mỗi phần.
