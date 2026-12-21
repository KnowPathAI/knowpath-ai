# Kết quả đo spike slide-video (SCRUM-305)

Đo ngày 16/12/2026 bằng `run_all.sh` trong image Docker của spike (`python:3.12-slim-bookworm`),
chạy trên Docker Desktop, Windows 11. Số liệu thô nằm trong `out/bench.md`, `out/timeline.json`,
`out/sync.txt` sau mỗi lần chạy.

| Công cụ | Version |
|---|---|
| python-pptx | 1.0.2 |
| LibreOffice | 7.4.7.2 |
| pdftoppm (poppler) | 22.12.0 |
| edge-tts | 7.4.2 |
| FFmpeg | 5.1.9 |
| Python | 3.12.16 |

## 1. Thời gian từng bước

| Bước | Deck mẫu 3 slide | Deck 10 slide |
|---|---|---|
| PPTX (python-pptx) | 0,25 s | 0,27 s |
| PDF + PNG (LibreOffice, pdftoppm) | 1,71 s | 2,13 s |
| TTS + phụ đề (edge-tts, song song 3) | 1,73 s | 4,79 s |
| Video (FFmpeg, H.264 + AAC) | 4,09 s | 12,49 s |
| **Tổng** | **7,78 s** | **19,68 s** |
| Thời lượng lời đọc | 54,3 s | 182,5 s |
| Dung lượng MP4 1280x720 | 1,1 MB | không đo |

Deck 10 slide lặp lại 3 slide mẫu (7 slide tiếng Việt, 3 slide tiếng Anh), chỉ để đo thời gian.
Các số trên là lúc dịch vụ TTS ổn định; xem mục 3 cho lúc không ổn định.

## 2. Đồng bộ âm thanh và hình (tiêu chí lệch ≤ 0,5 s)

| Deck | Tổng lời đọc | Video | Audio | Lệch lớn nhất ở mốc đổi slide |
|---|---|---|---|---|
| 3 slide | 54,288 s | 54,280 s | 54,296 s | 0,008 s (2 mốc) |
| 10 slide | 182,496 s | 182,520 s | 182,520 s | 0,032 s (9 mốc) |

Mốc đổi slide đo bằng phát hiện chuyển cảnh trong FFmpeg (`check_sync.sh`), so với tổng cộng dồn
thời lượng audio từng slide. Lệch đạt vì mỗi ảnh slide được giữ đúng bằng thời lượng audio của nó,
đo bằng cách giải mã ra PCM.

## 3. Độ ổn định của edge-tts

| Lần đo | Kết quả |
|---|---|
| Chạy pipeline lần 1 (song song 3) | 5 lỗi `ConnectionClosedBeforeAudio` liên tiếp ở 2 slide tiếng Việt; một slide hết 3 lần thử, pipeline dừng |
| Chạy pipeline lần 2 | 1 lỗi rồi thành công; TTS mất 42,7 s cho 3 slide |
| Thử từng giọng và boundary, tuần tự (22 request) | 3 lỗi, không gắn với loại boundary: có lúc `SentenceBoundary` lỗi, có lúc `WordBoundary` lỗi |
| Đo độ trễ, tuần tự (8 request) | 2 lỗi; mỗi lỗi mất khoảng 11,7 s mới báo; một request thành công mất 26,6 s |
| Song song 3 request cùng lúc | 1 lỗi sau 12,0 s; 2 thành công sau 16,8 s và 23,7 s |
| 15 request mỗi giọng `vi-VN-HoaiMyNeural`, `vi-VN-NamMinhNeural` (khoảng 10 phút sau) | 30/30 thành công, trung vị 1,1 s, một request 26,4 s |
| Chạy pipeline lần 3 đến 6 | Không lỗi, TTS 1,2–4,8 s |

Kết luận: lỗi dồn thành đợt chứ không đều. Ngoài đợt lỗi, một slide mất khoảng 1 s. Trong đợt lỗi,
mỗi request hỏng tốn khoảng 12 s. Với `MAX_ATTEMPTS = 5` và backoff 1+2+4+8 s, một slide xấu nhất mất
khoảng 75 s trước khi báo lỗi; deck 10 slide chạy song song 3 khi đó vào khoảng 300 s, sát giới hạn
5 phút của F35. Đây là số ước tính từ các lần đo trên, chưa đo trực tiếp.

Word boundary có cho cả `vi-VN` và `en-US` khi request thành công. `timeline.json` ghi mức timing của
từng slide; mọi lần chạy pipeline thành công đều ở mức `word`.

## 4. Chất lượng đầu ra

| Kiểm tra | Kết quả |
|---|---|
| Chữ tiếng Việt có dấu trong PDF/PNG | Đúng, font Noto Sans, không bị thay font |
| Tràn chữ | Không tràn ở 3 slide mẫu (tiêu đề ≤ 37 ký tự, bullet ≤ 70 ký tự) |
| Citation | Mỗi slide có dòng `Nguồn`/`Sources` ở chân slide |
| Speaker notes trong PPTX | Có, ghi bằng `notes_slide` |
| PDF | 3 trang, khớp 3 slide |
| MP4 | H.264 `yuv420p` 1280x720, AAC, phụ đề mềm `mov_text`, `+faststart` |
| Phụ đề `.srt`, `.vtt` | Có dấu câu (lấy lại từ notes vì word event không mang dấu câu); đôi khi còn cue một từ ở cuối câu (`lại.`) |
| Mở PPTX trong PowerPoint | Đạt: Tuấn mở `out/deck.pptx` bằng PowerPoint ngày 2026-12-17, mở không lỗi, nội dung 3 slide đúng. Phiên bản PowerPoint: Microsoft PowerPoint LTSC MSO (16.0.14326.20450) 32-bit |

## 5. Còn mở

- Đo thời gian khi deck có 20 slide và notes dài hơn; deck 10 slide ở đây lặp lại nội dung.
- Thử nhà cung cấp TTS chính thức (Azure AI Speech) và Piper offline để so sánh độ ổn định.
