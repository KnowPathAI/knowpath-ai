# Nghiên cứu công nghệ tạo slide và video bài giảng

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S11: research] https://bro73.atlassian.net/browse/SCRUM-305 |
| Người làm docs | Nguyễn Hữu Minh Tuấn |
| Người review | Từ Phúc Nguyên, Dương Hồng Minh |
| Trạng thái | **Đề xuất, chờ duyệt** |
| Version hiện tại | 1 |

| Version | Người làm docs | Thay đổi |
|---|---|---|
| 1 | Nguyễn Hữu Minh Tuấn | Bản đầu: so sánh phương án từng khâu, quyết định đề xuất, số đo từ spike `spikes/slide-video/` |

Tài liệu này chọn công nghệ cho F34 (Slide Deck) và F35 (Narrated Video). Số đo lấy từ spike
[`spikes/slide-video/`](../../spikes/slide-video/), chi tiết ở
[`spikes/slide-video/bench.md`](../../spikes/slide-video/bench.md). Phương án nào chưa chạy trong
spike thì ghi rõ "chưa thử".

## 1. Yêu cầu

| Tính năng | Yêu cầu |
|---|---|
| F34 Slide Deck | Deck 8–20 slide từ trang wiki hoặc cụm đồ thị; mỗi slide có speaker notes và ít nhất 1 citation; xuất PPTX và PDF; PPTX mở trong PowerPoint không lỗi, chữ không tràn khung; ≥ 85% citation đúng nguồn |
| F35 Narrated Video | Deck → MP4 H.264 có giọng đọc và phụ đề; lệch audio mỗi slide ≤ 0,5 s; deck 10 slide render ≤ 5 phút; lưu S3; TTS lỗi được retry |
| Chung | Chạy trong worker nền (RabbitMQ), không chặn request của người dùng; tiếng Việt và tiếng Anh |

## 2. Pipeline

```
LLM (qua LLM Gateway) → deck JSON (schema: title, bullets, notes, citations)
  → python-pptx → deck.pptx
  → LibreOffice headless → deck.pdf → pdftoppm → slide-N.png
  → TTS đọc notes từng slide (song song) → slide-N.mp3 + mốc thời gian từng từ
  → phụ đề .srt/.vtt
  → FFmpeg: mỗi ảnh giữ đúng bằng thời lượng audio của slide, ghép, H.264 + AAC, phụ đề mềm
  → S3
```

Thời lượng hình của mỗi slide lấy đúng bằng thời lượng audio của slide đó (đo bằng cách giải mã ra
PCM), nên lệch audio không cộng dồn qua các slide.

## 3. So sánh phương án

### 3.1. Tạo PPTX

| Phương án | Ưu | Nhược | Chi phí | Đã thử |
|---|---|---|---|---|
| **python-pptx** | Cùng Python với `services/ai`; PPTX là shape và text thật, sửa được; ghi được speaker notes | API mức thấp, phải tự dàn layout; không tự co chữ khi tạo | Miễn phí (MIT) | Có: 0,25 s cho 3 slide |
| PptxGenJS | API layout gọn hơn | Chạy Node, phải thêm runtime thứ hai vào worker Python | Miễn phí (MIT) | Chưa thử |
| Marp | Viết slide bằng Markdown, nhanh | PPTX xuất mặc định là ảnh nền, không sửa được chữ | Miễn phí (MIT) | Chưa thử |

### 3.2. Xuất PDF

| Phương án | Ưu | Nhược | Chi phí | Đã thử |
|---|---|---|---|---|
| **LibreOffice headless** từ chính PPTX | PDF và PPTX cùng một nguồn render; có sẵn trong Debian | Image nặng; cần cài font tiếng Việt, nếu thiếu sẽ thay font và làm tràn chữ | Miễn phí | Có: PDF + PNG 1,7 s (3 slide), 2,1 s (10 slide) |
| Gotenberg (LibreOffice đóng gói thành service HTTP) | Một service chuyển đổi dùng chung được với phần ingest | Thêm một container phải vận hành | Miễn phí | Chưa thử |

### 3.3. TTS (giọng đọc)

| Phương án | Ưu | Nhược | Chi phí | Đã thử |
|---|---|---|---|---|
| edge-tts | Có giọng `vi-VN-HoaiMyNeural`, `vi-VN-NamMinhNeural`; trả mốc thời gian từng từ; không cần khóa | Client không chính thức; lỗi theo đợt (mục 4) | Miễn phí | Có |
| **Azure AI Speech** | Cùng bộ giọng vi-VN, dịch vụ chính thức, có SLA | Thêm nhà cung cấp ngoài AWS | Bậc miễn phí 0,5 triệu ký tự/tháng (chưa kiểm chứng trong spike) | Chưa thử |
| Piper | Chạy offline, có giọng `vi_VN` | Chất lượng giọng thấp hơn; không có mốc từng từ sẵn | Miễn phí | Chưa thử |
| Google Cloud TTS (Chirp 3 HD) | Có vi-VN | Thêm nhà cung cấp; giá cao hơn khi vượt bậc miễn phí | Theo bảng giá nhà cung cấp (chưa kiểm chứng) | Chưa thử |
| Amazon Polly | Cùng AWS | Không có giọng tiếng Việt, chỉ dùng được cho tiếng Anh | Theo bảng giá AWS | Chưa thử |

Ước lượng dùng: notes trong deck mẫu trung bình 273 ký tự/slide, nên một video 10 slide khoảng 2.700
ký tự. Nếu notes thật dài khoảng 600 ký tự/slide thì mỗi video khoảng 6.000 ký tự. Các số giá ở bảng
trên cần đối chiếu lại với trang giá chính thức trước khi chốt.

### 3.4. Phụ đề

| Phương án | Ưu | Nhược | Đã thử |
|---|---|---|---|
| **Mốc từng từ do TTS trả về** | Khớp giọng đọc, không tốn thêm bước | Mốc từ không có dấu câu, phải lấy lại từ notes | Có: mọi lần chạy thành công đều có mốc từng từ (vi và en) |
| Chia theo độ dài câu | Không phụ thuộc nhà cung cấp | Lệch trong câu dài | Có, là đường dự phòng trong `tts.py` |
| Căn bằng Whisper | Chính xác | Chậm, tốn GPU/CPU | Chưa thử |

### 3.5. Ghép video

| Phương án | Ưu | Nhược | Đã thử |
|---|---|---|---|
| **FFmpeg CLI** | Một lượt lệnh, kiểm soát chính xác thời lượng từng đoạn; có sẵn trong Debian | Lệnh dài, phải sinh bằng script | Có: 4,1 s (3 slide), 12,5 s (10 slide) |
| MoviePy | API Python | Chậm hơn, thực chất vẫn gọi FFmpeg | Chưa thử |
| Remotion | Hiệu ứng phong phú | Cần Node và trình duyệt headless; nặng cho worker | Chưa thử |

## 4. Số đo từ spike

| Chỉ số | Kết quả | Tiêu chí |
|---|---|---|
| Thời gian deck 3 slide (54,3 s lời đọc) | 7,8 s | — |
| Thời gian deck 10 slide (182,5 s lời đọc) | 19,7 s | ≤ 5 phút |
| Lệch audio, video so với tổng lời đọc | ≤ 0,024 s | ≤ 0,5 s |
| Lệch tại mốc đổi slide | ≤ 0,032 s (9 mốc, deck 10 slide) | ≤ 0,5 s |
| Kích thước image worker (Python + LibreOffice + poppler + FFmpeg + font) | 1,44 GB | — |

Độ ổn định edge-tts: trong khoảng 10 phút đầu, nhiều request liên tiếp bị đóng
(`ConnectionClosedBeforeAudio`), mỗi lần mất khoảng 12 s mới báo lỗi. Sau đó 30/30 request thành công,
trung vị 1,1 s. Lỗi không gắn với loại mốc thời gian (từ hay câu). Ước tính từ các số này: nếu rơi vào
đợt lỗi, deck 10 slide có thể mất khoảng 300 s, sát giới hạn 5 phút (ước tính, chưa đo trực tiếp).

## 5. Quyết định đề xuất và lý do

| Khâu | Chọn | Lý do | Đánh đổi |
|---|---|---|---|
| PPTX | python-pptx | Cùng ngôn ngữ với `services/ai`; PPTX sửa được; có speaker notes | Tự dàn layout; giới hạn độ dài trong schema để chống tràn chữ (tiêu đề ≤ 60 ký tự, ≤ 6 bullet, bullet ≤ 90 ký tự) |
| PDF | LibreOffice headless từ PPTX | Một nguồn render cho cả PPTX và PDF | Image worker 1,44 GB; bắt buộc cài font Noto Sans |
| TTS | Interface `TtsProvider`; dev dùng edge-tts, prod dùng Azure AI Speech, dự phòng Piper | edge-tts đủ cho dev và có giọng vi-VN tốt nhưng không ổn định và không chính thức | Thêm nhà cung cấp ngoài AWS cho prod |
| Phụ đề | Mốc từng từ của TTS; dự phòng chia theo câu | Khớp giọng đọc, không tốn thêm bước | Phải lấy lại dấu câu từ notes |
| Video | FFmpeg CLI, một lượt | Đạt lệch ≤ 0,5 s nhờ thời lượng hình bằng thời lượng audio | Lệnh FFmpeg sinh bằng script |
| Retry TTS | 5 lần, backoff 1, 2, 4, 8 s | F35 yêu cầu retry; lỗi edge-tts dồn theo đợt | Trường hợp xấu nhất gần 5 phút với deck 10 slide |

## 6. Gắn vào kiến trúc

Theo HLD (quyết định 4 và 7): core đẩy ngữ cảnh vào, `ai` không gọi ngược core.

| Bước | Ai làm |
|---|---|
| Nhận yêu cầu tạo deck, ghi job `PENDING` vào PostgreSQL | core |
| Gửi `job.generation.slides` hoặc `job.generation.video`, kèm ảnh chụp nội dung trang wiki (`page_id`, `revision_id`, markdown, đoạn trích) hoặc khóa S3 chứa nội dung đó | core |
| Sinh deck, render, TTS, ghép video, tải lên S3 (`decks/{workspace}/{deck_id}/deck.pptx`, `deck.pdf`, `lecture.mp4`, `lecture.vtt`) | worker `ai` |
| Gửi `event.generation.progress`, `event.generation.done` hoặc `event.job.failed` | worker `ai` |
| Cập nhật trạng thái, đẩy SSE cho web | core |

- Tách container `generation-worker` và hàng đợi riêng để render không làm chậm job parse.
- Job nền không dùng khóa BYOK (HLD mục 5), nên khóa TTS là khóa hệ thống trong secret của worker.
- Frontend: xem deck bằng PDF.js; video bằng `<video>` và `<track kind="subtitles">` với file `.vtt`.
- Cần bổ sung vào sơ đồ HLD: nhà cung cấp TTS ở ô dịch vụ ngoài; CloudFront trước S3.

## 7. Việc còn mở

| Mục | Ghi chú |
|---|---|
| PPTX mở trong PowerPoint | Đạt: mở không lỗi (xem `spikes/slide-video/bench.md` mục 4) |
| TTS có đi qua LLM Gateway không | Hỏi Nguyên |
| Dùng thêm Azure ngoài AWS cho TTS tiếng Việt | Cần chốt trong HLD |
| Phần ingest có cần LibreOffice không (để dùng chung Gotenberg) | Hỏi Minh |
| Định dạng xuất trang wiki làm đầu vào deck (Markdown + metadata citation) | Hỏi Hải Đăng |
| Thử Azure AI Speech và Piper | Chưa có số đo; làm khi bắt đầu F35 |
| Deck 20 slide, notes dài | Deck 10 slide trong spike lặp lại nội dung 3 slide |
| Kiểm citation đúng nguồn (≥ 85%) | Dùng lại citation verifier của phần hỏi đáp (K2.1) |
