# SCRUM-305: Nghiên cứu công nghệ slide và video

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S11: research] Nghiên cứu công nghệ slide và video — https://bro73.atlassian.net/browse/SCRUM-305 |
| PR | [#27](https://github.com/KnowPathAI/knowpath-ai/pull/27) |
| Người làm docs | Nguyễn Hữu Minh Tuấn |
| Người review | Từ Phúc Nguyên, Dương Hồng Minh |
| Version hiện tại | 3 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1 | 2026-12-16 | Nguyễn Hữu Minh Tuấn | Bản đầu |
| 2 | 2026-12-17 | Nguyễn Hữu Minh Tuấn | Sửa theo review của Minh: `run_all.sh` không xóa file ngoài output của spike, `check_sync.sh` không báo đạt khi thiếu mốc đổi slide, thêm test; ghi kết quả mở PPTX bằng PowerPoint |
| 3 | 2026-12-17 | Nguyễn Hữu Minh Tuấn | Sửa theo review vòng 2 của Minh: mẫu `slide-*` quá rộng nên xóa nhầm `slide-interview.mp3`, `slide-draft.png`; chỉ còn nhận tên đánh số `slide-<số>`, dùng chung một định nghĩa (`lib.sh`) cho `clean_out.sh`, `to_pdf.sh`, `tts.py` |

Kết quả lâu dài (so sánh phương án, quyết định, gắn vào kiến trúc) nằm ở knowledge doc
[`docs/research/slide-video.md`](../research/slide-video.md). File này ghi task đã thử gì, đo được gì
và cách kiểm tra lại.

## 1. Câu hỏi

Chọn công nghệ nào cho từng khâu của F34 (Slide Deck) và F35 (Narrated Video): tạo PPTX, xuất PDF,
TTS, phụ đề, ghép video. Cần trả lời trước Sprint 1 vì F34, F35 bị chặn bởi task này, và vì lựa chọn
ảnh hưởng image của worker (`services/ai`) và nhà cung cấp ngoài trong HLD.

Câu hỏi phụ cần số đo:

- Lệch audio từng slide có giữ được ≤ 0,5 s không?
- Deck 10 slide có render trong ≤ 5 phút không?
- Chữ tiếng Việt có dấu có hiển thị đúng và không tràn khung không?

## 2. Phương án đã thử

| Khâu | Đã chạy trong spike | Chỉ khảo sát tài liệu |
|---|---|---|
| PPTX | python-pptx | PptxGenJS, Marp |
| PDF | LibreOffice headless + pdftoppm | Gotenberg |
| TTS | edge-tts (`vi-VN-HoaiMyNeural`, `vi-VN-NamMinhNeural`, `en-US-AriaNeural`) | Azure AI Speech, Piper, Google Cloud TTS, Amazon Polly |
| Phụ đề | Mốc từng từ của TTS; chia theo câu (dự phòng) | Căn bằng Whisper |
| Video | FFmpeg CLI | MoviePy, Remotion |

Cách thử: spike [`spikes/slide-video/`](../../spikes/slide-video/) chạy toàn pipeline trên một deck
JSON viết tay (3 slide: 2 tiếng Việt, 1 tiếng Anh; mỗi slide có notes và citation, mã trang wiki là dữ
liệu mẫu). Mọi công cụ nằm trong một image Docker, cũng là bản thử cho container `generation-worker`.

Chạy lại (cần Docker và mạng cho edge-tts):

```bash
cd spikes/slide-video
docker build -t kpa-slide-video-spike .
docker run --rm -v "$PWD/out:/spike/out" kpa-slide-video-spike
```

Lệnh in bảng thời gian và kết quả kiểm tra đồng bộ, đồng thời ghi `out/` gồm `deck.pptx`, `deck.pdf`,
`png/`, `lecture.mp4`, `lecture.srt`, `lecture.vtt`, `timeline.json`, `bench.md`.

Ngoài pipeline, độ ổn định của edge-tts được đo riêng bằng các lượt gọi tuần tự và song song, tách
theo giọng và loại mốc thời gian (từ hay câu). Kết quả ở mục 3.

## 3. Kết luận và số liệu

Số đo đầy đủ: [`spikes/slide-video/bench.md`](../../spikes/slide-video/bench.md).

### 3.1. Đối chiếu tiêu chí nghiệm thu

| Tiêu chí (Jira) | Kết quả | Kiểm tra ở đâu |
|---|---|---|
| `docs/research/slide-video.md` so sánh ≥ 2 phương án mỗi khâu, ưu nhược, chi phí | Đạt: mỗi khâu có 2–5 phương án | [`docs/research/slide-video.md`](../research/slide-video.md) mục 3 |
| Spike tạo deck 3 slide có citation và speaker notes, xuất PPTX và PDF | Đạt | `out/deck.pptx`, `out/deck.pdf`, `out/png/` sau khi chạy |
| Spike tạo MP4 từ deck, có giọng TTS và file phụ đề | Đạt: H.264 1280x720 `yuv420p`, AAC, phụ đề mềm `mov_text` và file `.srt`, `.vtt` | `out/lecture.mp4`, `out/lecture.vtt` |
| Một trang "quyết định đã chọn và lý do" | Đạt | [`docs/research/slide-video.md`](../research/slide-video.md) mục 5 |
| PPTX mở được trong PowerPoint không lỗi | Đạt: Tuấn mở `out/deck.pptx` bằng PowerPoint ngày 2026-12-17, mở không lỗi, nội dung 3 slide đúng. Phiên bản PowerPoint: Microsoft PowerPoint LTSC MSO (16.0.14326.20450) 32-bit | Mở `out/deck.pptx` bằng PowerPoint |
| PDF đúng nội dung | Đạt: 3 trang, đúng chữ có dấu, không tràn chữ | `out/png/slide-*.png` |
| MP4 phát được, lệch audio từng slide ≤ 0,5 s | Đạt: lệch lớn nhất 0,008 s (3 slide), 0,032 s (10 slide) | `out/sync.txt`, script `check_sync.sh` |
| Ghi rõ thời gian render của deck mẫu | Đạt: 7,8 s (3 slide), 19,7 s (10 slide) | `out/bench.md` |
| Nguyên, Minh duyệt báo cáo | Chờ review | PR |

### 3.2. Số đo chính

| Chỉ số | Deck 3 slide | Deck 10 slide |
|---|---|---|
| PPTX | 0,25 s | 0,27 s |
| PDF + PNG | 1,71 s | 2,13 s |
| TTS + phụ đề | 1,73 s | 4,79 s |
| Video | 4,09 s | 12,49 s |
| **Tổng** | **7,78 s** | **19,68 s** |
| Lời đọc | 54,3 s | 182,5 s |

Deck 10 slide lặp lại 3 slide mẫu, chỉ để đo thời gian. Image Docker của spike nặng 1,44 GB.

### 3.3. Phát hiện ngoài dự kiến

| Phát hiện | Bằng chứng | Hệ quả |
|---|---|---|
| edge-tts lỗi theo đợt, không đều | Khoảng 10 phút đầu: nhiều request liên tiếp bị đóng (`ConnectionClosedBeforeAudio`), mỗi lần ~12 s mới báo; sau đó 30/30 request thành công, trung vị 1,1 s | Không dùng edge-tts cho prod; retry 5 lần; trường hợp xấu nhất ước tính ~300 s cho 10 slide, sát giới hạn 5 phút |
| Lỗi không do loại mốc thời gian | Có lượt `SentenceBoundary` lỗi còn `WordBoundary` thành công, và ngược lại | Bỏ giả thuyết ban đầu "giọng vi-VN không hỗ trợ mốc từng từ"; mọi lần chạy thành công đều có mốc từng từ |
| Mốc từng từ không mang dấu câu | Phụ đề lần đầu ra "Xin chào các bạn Bài học..." | `tts.py` lấy lại dấu câu từ notes rồi mới ngắt cue |
| Font tiếng Việt phải có sẵn trong image | Khảo sát trước spike: LibreOffice thay font khi thiếu, làm đổi kích thước chữ. Spike cài Noto Sans và PDF đúng; chưa thử bỏ font để tái hiện lỗi | Image worker bắt buộc có font tiếng Việt |

Còn một lỗi nhỏ ở phụ đề: đôi khi một cue chỉ còn một từ ở cuối câu (ví dụ `lại.`).

### 3.4. Kiểm tra code spike

| Lệnh | Kết quả |
|---|---|
| `ruff format --check`, `ruff check` (cấu hình chép từ `services/ai`) | Sạch |
| `mypy --strict` | Sạch, 3 file |
| `bash -n` cho các script và test | Sạch |
| `bash tests/run_tests.sh` trong Docker | 27 kiểm tra đạt: 5 của `check_sync.sh`, 20 của `clean_out.sh`, `run_all.sh` và `to_pdf.sh` (chạy LibreOffice thật), 2 của `slide_images()` trong `tts.py` |
| Cùng bộ test chạy với script cũ | Với `55e64c1`: 5 kiểm tra không đạt (thiếu mốc vẫn exit 0; `keep.txt` bị xóa khi deck lỗi). Với `5eb94c1`: 7 kiểm tra không đạt (4 do xóa nhầm `slide-interview.mp3`, `slide-draft.png`, `slide-1-old.png` ở `clean_out.sh` và `to_pdf.sh` đúng như Minh nêu ở vòng 2; 2 do chưa có `slide_images()`; 1 do `check_sync.sh` chưa báo lỗi rõ khi thiếu file đầu vào) |
| Chạy `run_all.sh` với `sample_deck.json`, `out/` có sẵn `keep.txt`, `audio/slide-interview.mp3`, `png/slide-draft.png`, chạy 2 lần liên tiếp | `SYNC OK` cả 2 lần, 3 file còn nguyên, `timeline.tsv` đúng 3 dòng trỏ tới `slide-1..3.png` |
| `ruff format --check`, `ruff check`, `mypy --strict` sau khi sửa `tts.py` | Sạch |

### 3.5. Sửa theo review (version 2 và 3)

| Comment của Minh | Nguyên nhân | Cách sửa |
|---|---|---|
| `run_all.sh`: `find "$OUT" -delete` xóa cả file không do spike tạo, kể cả khi deck lỗi | Dọn cả thư mục `OUT` (do người chạy chọn) trước khi kiểm tra deck | Kiểm tra deck trước; dọn bằng `clean_out.sh`, chỉ xóa đúng các file spike tự ghi (`deck.*`, `lecture.*`, `timeline.*`, `audio/slide-*.mp3`, `png/slide-*.png`, ...); `to_pdf.sh` không còn `rm -rf` cả `png/` |
| `check_sync.sh`: báo `SYNC OK` dù thiếu một mốc đổi slide | `NF == 2` bỏ qua dòng không ghép được; ghép theo thứ tự nên mốc sau bị lệch cặp | Chỉ so từng mốc khi số mốc phát hiện đúng bằng N−1; không đủ thì in `UNVERIFIED` và exit 2 (khác 0 = đạt, 1 = lệch); lệch tổng độ dài vẫn là `FAILED` |

Vòng 2 (review `5eb94c1`):

| Comment của Minh | Nguyên nhân | Cách sửa |
|---|---|---|
| `clean_out.sh:14`: mất `audio/slide-interview.mp3`, `png/slide-draft.png` khi dùng deck hợp lệ; cần xử lý cả `to_pdf.sh:12` và `tts.py:242` | Glob `slide-*` khớp cả tên không do spike sinh; 4 chỗ dùng cùng mẫu rộng (`clean_out.sh`, `to_pdf.sh` xóa và đếm, `tts.py` đọc ảnh vào timeline). Test vòng 1 chỉ dùng tên `slide-1.*` nên không bắt được | Chỉ nhận `slide-<số>.png`/`.mp3`: `lib.sh` cho hai script bash, `slide_images()` cho `tts.py` (lọc bằng regex, sắp xếp theo số). Đã rà mọi `rm`, `find`, `glob` còn lại trong spike, không còn chỗ nào dùng mẫu rộng |

Ghi chú giới hạn: file nằm trong `out/` mà trùng đúng tên output cố định (`deck.pptx`, `lecture.mp4`, ...) hoặc dạng `slide-<số>` vẫn bị ghi đè khi chạy lại, vì đó là tên spike sinh ra. Muốn tránh hẳn thì trỏ `OUT` tới một thư mục riêng.

Test mới: `spikes/slide-video/tests/` (`bash tests/run_tests.sh`, chạy trong Docker, FFmpeg tạo video giả có mốc đổi slide biết trước).

## 4. Đề xuất

Chọn cho dự án (chi tiết lý do và đánh đổi ở [`docs/research/slide-video.md`](../research/slide-video.md) mục 5):

| Khâu | Chọn |
|---|---|
| PPTX | python-pptx, schema giới hạn độ dài để chống tràn chữ |
| PDF | LibreOffice headless từ chính PPTX, font Noto Sans trong image |
| TTS | Interface `TtsProvider`: dev dùng edge-tts, prod dùng Azure AI Speech, dự phòng Piper |
| Phụ đề | Mốc từng từ của TTS, dự phòng chia theo câu |
| Video | FFmpeg CLI một lượt, thời lượng hình bằng thời lượng audio |

Xem lại quyết định khi:

- Azure AI Speech không được chấp nhận trong HLD: thử Piper hoặc Google Cloud TTS và đo lại.
- Image 1,44 GB làm chậm triển khai: tách LibreOffice ra service riêng (Gotenberg).
- Deck 20 slide với notes dài vượt 5 phút: đo lại với nhà cung cấp TTS chính thức.

Câu hỏi còn mở (hỏi Nguyên, Minh, Hải Đăng) ghi ở
[`docs/research/slide-video.md`](../research/slide-video.md) mục 7.

