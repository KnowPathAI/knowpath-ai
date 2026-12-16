# SCRUM-306 · Learner memory và Feynman

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S12 · Nghiên cứu learner memory và Feynman](https://bro73.atlassian.net/browse/SCRUM-306) |
| PR | [#30](https://github.com/KnowPathAI/knowpath-ai/pull/30) |
| Người làm docs | Phạm Đăng Khoa |
| Người review | Dương Hồng Minh, Từ Phúc Nguyên |
| Version hiện tại | 3 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-14 | Phạm Đăng Khoa | Báo cáo, thiết kế, prompt và bản chạy thử đầu tiên |
| 2 | 2026-12-16 | Phạm Đăng Khoa | Đối chiếu HLD, V5 của S03, xử lý chấm lại và kiểm tra kết quả Feynman offline |
| 3 | 2026-12-16 | Phạm Đăng Khoa | Chuẩn hóa quyết định, type hint, kiểm tra Python và phần bàn giao PR |

## Câu hỏi

KPA cần lưu hoạt động học, nhận định và hồ sơ thế nào để người học xem được căn cứ và chỉnh dữ liệu của mình? KPA cần chấm lời tự giải thích thế nào để phân biệt ý đúng, thiếu, sai và dẫn được về wiki?

## Phương án đã thử

- Đối chiếu F26–F33 trong tài liệu phân công, đề cương capstone, mã memory của WeKnora, HLD v0.3 và migration V5 của S03 ở commit `9cad9d6`. Tài liệu đề xuất thiết kế tương thích với phạm vi core/learning. [Báo cáo và bảng đề xuất](../research/memory-feynman.md)
- Chạy quy tắc hai lượt trên log mẫu có sự kiện nhận lại, chấm lại, khác learner và khác workspace. Khi chấm lại, phiên chấm mới thay trọn kết quả cũ và giữ thứ tự của lần làm bài. [Spike](../../spikes/memory/README.md)
- Chạy prompt theo rubric trên ba bài làm tiếng Việt. Thử các bản prompt với Qwen3-4B, gồm cách chấm gộp và cách tách từng tiêu chí. So 4B với 8B bằng cùng prompt v3 và fixture. [Prompt v3](../../prompts/feynman/s12-v3.md)

Codex hỗ trợ rà nguồn, viết tài liệu, mã và test, với kết quả được kiểm tra bằng đối chiếu mã nguồn, unit test, chạy model local và đọc phản hồi cạnh wiki mẫu.

## Kết luận và số liệu

| Tiêu chí | Kiểm tra đã chạy | Kết quả |
|---|---|---|
| Mỗi fact có ít nhất một event | `py -3 spikes/memory/consolidate.py spikes/memory/events.jsonl` | Sinh 2 fact từ 9 event duy nhất. Cả hai có 2 event hỗ trợ. Fact đã khắc phục có thêm 2 event xác nhận. |
| Replay, chấm lại và xác thực phản hồi | `py -3 -m unittest discover -s spikes/memory -v` và pytest theo cấu hình repo. | 13/13 test đạt. Coverage dòng của hai script là 81% khi gộp pytest với lệnh consolidation và xác thực báo cáo offline. |
| Format, lint và kiểm tra kiểu | `ruff check`, `ruff format --check`, `mypy --strict` trên `spikes/memory` theo cấu hình `services/ai/pyproject.toml`. [Lệnh kiểm tra](../../spikes/memory/README.md#verify-the-submission-offline) | Tất cả đạt. |
| Chuẩn bị commit và PR | Lefthook kiểm tra các tiêu đề đề xuất. Gitleaks quét bộ 13 file của S12. | Tiêu đề hợp lệ. Gitleaks báo 0 phát hiện. |
| Chạy Feynman trên 3 ví dụ | Runner gọi Qwen3-8B Q4_K_M qua llama.cpp local. Kết quả có thể kiểm tra lại bằng `py -3 spikes/memory/run_feynman.py --verify-report evals/feynman/s12-results.json`. | 3/3 bài và 9/9 nhãn: 7 đúng, 1 thiếu, 1 sai. Tất cả mã đoạn wiki khớp rubric. [Kết quả thô](../../evals/feynman/s12-results.json) |
| Minh duyệt bảng đưa vào S03 | Đối chiếu với V5 và khóa cùng scope. [PR S03](https://github.com/KnowPathAI/knowpath-ai/pull/24) | Chờ Minh duyệt. |

## Đề xuất

- Minh review việc giữ `evidence_id` bắt buộc, bổ sung bảng chứa sự kiện còn lại, tái sử dụng `page_mastery` và chọn thời điểm cập nhật migration.
- Nguyên review luồng kết quả từ worker về core qua RabbitMQ và cách kiểm tra scope, phiên bản, wiki revision khi ghi. Đề xuất Qwen3-8B làm baseline local, sau đó đánh giá thêm nhiều chủ đề trước khi quyết định model production. [Trang quyết định](../research/memory-feynman-decisions.md)

## PR

[PR #30](https://github.com/KnowPathAI/knowpath-ai/pull/30) vào `dev` gồm báo cáo, work doc, prompt, fixture, kết quả chấm và spike. Reviewer của S12 là Minh và Nguyên.
