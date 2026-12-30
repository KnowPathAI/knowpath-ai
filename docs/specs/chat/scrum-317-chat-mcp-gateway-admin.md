# SCRUM-317: Phân tích Chat, Agent, MCP, LLM Gateway và Admin

| Thông tin | Nội dung |
|---|---|
| Task | https://bro73.atlassian.net/browse/SCRUM-317 |
| Module | chat (chạm thêm mcp, llm-gateway, admin) |
| Người làm | Nguyên |
| Trạng thái | Đang làm |

## 1. Mục tiêu

Phân tích nghiệp vụ, dữ liệu, quyền và phụ thuộc của hỏi đáp, MCP, LLM Gateway và Admin, viết vào phần A của [02-nguyen.md](../../research/sprint-1/02-nguyen.md). Yêu cầu trong spec áp dụng cho cả kỳ dự án; SCRUM-317 chỉ bàn giao tài liệu, chưa code.

## 2. Tham chiếu

- [Module chat](README.md), [phân tích quyền của Tuấn](../../research/sprint-1/05-tuan.md), [phân tích Wiki của Hải Đăng](../../research/sprint-1/03-hai-dang.md)
- [HLD](../../hld.md), [thiết kế database](../../db/design.md), [mock UI](../../ui/qa-admin.md), [mẫu nghiên cứu](../../research/sprint-1/00-mau.md)
- Đề cương `SP27_TamTTT_KnowPathAI.docx` (nguồn yêu cầu) và tài liệu phân công `KnowPathAI_PhanCong_Module.docx` (chỉ để chia module), cả hai ngoài repo
- Comment trên SCRUM-317 ngày 27/12 và 28/12

## 3. Phạm vi

Làm: phần A và minh chứng A trong `02-nguyen.md` cho F13, F14, F16, F36, F37, F38, F39, F40, X04.

Không làm: phần B (SCRUM-318), code, prototype, F15 (Minh), F17 (Hải Đăng), chính sách quota/tiền/token chi tiết (task riêng, chưa có mã).

## 4. Yêu cầu đã chốt

Mã `Q…` là số câu hỏi khi phỏng vấn chủ module. Mã `D…` tra ở mục 6. Phần ngoài đề cương ghi "(mở rộng)".

### Chat và phạm vi nguồn (F13, F14)

- Chỉ trả lời từ tài liệu đã tải lên; Wiki không phải nguồn của chat. Thiếu bằng chứng thì nói rõ phần nào không tìm thấy trong nguồn đang chọn, không bịa và không kết luận thông tin không tồn tại.
- Trả lời bằng ngôn ngữ của câu hỏi.
- Chat riêng tư của người tạo; PLATFORM_ADMIN không đọc chat người khác.
- Lịch sử chat xem lại, đổi tên, xóa; tên đặt theo câu hỏi đầu.
- Phạm vi hỏi là workspace, hoặc nhiều folder (gồm folder con) và nhiều tài liệu chọn cùng lúc, lấy hợp và bỏ trùng (D11); hiện bằng nhãn khớp bộ lọc thật. Có lối mở phiên từ folder/file. Không có nhãn thì tìm toàn workspace theo quyền. Đổi nhãn được trong cùng phiên, giữ lịch sử cũ (Q12, Q14).
- Nguồn và model chốt lúc gửi tin; quyền và trạng thái nguồn kiểm lúc thực thi (Q58).
- Hỏi theo folder thì dùng nguồn đã sẵn sàng, chỉ giải thích file chưa sẵn sàng khi người dùng hỏi hoặc chọn đúng file đó (Q56).
- Mọi nguồn đã chọn hết hiệu lực thì yêu cầu chọn lại, không mở rộng ra toàn workspace (Q57).
- Mở tài liệu gốc cạnh khung chat. Bấm số citation hiện đoạn trích, bấm tiếp mở đúng trang hoặc mốc video.
- Mỗi nhận định về tài liệu có citation (Q45). Nguồn mâu thuẫn thì nêu cả hai (Q46). Được tính từ số liệu nguồn, ghi cách tính; phép tính vẫn có thể sai (Q47).
- Được tìm bổ sung trước khi trả lời; không hứa sửa mọi lỗi sau khi đã hiển thị (Q48).
- Nguồn bị ẩn, xóa hoặc citation không còn dùng được thì giữ nguyên câu chat cũ, citation xám, không hiện đoạn trích (Q49, D7). Minh đang đề xuất khác, chờ thống nhất.
- Câu hỏi mơ hồ thì hỏi lại ngắn gọn (Q53). Không bắt kiểm kê số tài liệu đã dùng (Q54). Cách giải thích và ví dụ điều khiển bằng prompt (Q55).
- Gửi thêm khi đang trả lời thì tin mới chờ đến lượt (Q50). Mất mạng hoặc reload không hủy, không gửi trùng; quay lại lấy kết quả của cùng yêu cầu (Q51).
- Lỗi giữa chừng giữ phần dở, đánh dấu chưa hoàn tất, cho thử lại; không đổi provider để viết tiếp (Q52).
- Có nút báo câu trả lời/citation sai; OWNER/ADMIN workspace xử lý (D9). Người xử lý chỉ nhận câu hỏi, câu trả lời/citation và lý do người dùng gửi, không mở được cả chat (Q72).

### Agent, Web Search, Research (F16)

- Không có công tắc Agent: chat tự quyết định số lượt tìm, hiện tiến độ ngắn gọn, bấm dừng được và giữ phần đã hiện với nhãn "Đã dừng" (Q15, Q16).
- Được viết lại truy vấn, tách câu hỏi tìm song song, xem danh sách tài liệu trong phạm vi. Không tự đọc đoạn lân cận hoặc cả trang.
- Tối đa 3 lượt tìm mỗi câu hỏi, đủ thì dừng (Q59). Nhánh lỗi thì giữ kết quả nhánh thành công, thử lại trong ngân sách còn lại; timeout không phải bằng chứng thiếu thông tin (Q60).
- Web Search (mở rộng): OWNER/ADMIN workspace bật/tắt cho workspace, mặc định bật (D2); người dùng bấm nút Web mới dùng; không tự tìm vì thiếu bằng chứng; ghi rõ phần lấy từ web. Đã đồng ý thì không hỏi lại từng lượt, không phải duyệt câu truy vấn (Q73, D3).
- Research (mở rộng): chạy nền thành job, chỉ dùng khóa hệ thống (D6). Tối đa 50 lượt tìm, đủ thì dừng, hết lượt thì tổng hợp phần có bằng chứng và nêu phần thiếu. Dùng riêng web được khi chưa có tài liệu nếu web được phép. Báo cáo có đề mục và citation trong chat, tải được PDF, không tự ghi Wiki (Q74–Q77).

### MCP (F36)

- Làm đầy đủ, gồm tải lên và xóa nguồn (xóa là mở rộng).
- Kết nối bằng OAuth: đăng nhập trên KnowPathAI, chọn một workspace, tick quyền (Q22, Q25). Access token 1 giờ; refresh hết hạn sau 7 ngày không dùng hoặc 30 ngày từ lần cấp quyền (Q23, Q26).
- Có thêm token thủ công, người tạo chọn hạn, không tự refresh (Q70, Q78).
- Quyền Xóa tách khỏi Ghi; Ghi và Xóa đều kèm Đọc (D8); không cấp vượt quyền thành viên (Q27, Q29).
- Làm `create_quiz`, chỉ cần quyền Đọc (D8): quiz là dữ liệu học của riêng người gọi, VIEWER tạo được như trên web. Token chỉ đọc vì vậy tạo được quiz cá nhân và tốn quota của người đó.
- Token thủ công bắt buộc có hạn, mặc định 90 ngày, không có lựa chọn không hết hạn (D9).
- Chủ token thu hồi quyền của mình; OWNER/ADMIN workspace thu hồi kết nối vào workspace đó (Q24).
- `ask` không tạo chat trên web (Q71).
- Tác vụ lâu trả mã và trạng thái, lấy kết quả sau (Q61).
- Ghi Wiki chỉ qua AI Wiki của KnowPathAI, không nhận nội dung agent ngoài tự soạn (Q28). Không cần người xác nhận trước khi thành revision (D5); Hải Đăng đang đề xuất có xác nhận.
- Trang đổi sau lúc AI đọc thì không ghi đè, báo thử lại với bản mới nhất, không tự gộp (Q62).
- Thu hồi kết nối chặn lời gọi mới và refresh; tác vụ đã nhận vẫn chạy xong (Q63). Người dùng mất quyền hoặc bị khóa thì không lưu kết quả (D4). Cần đối chiếu với `design.md` mục Đăng nhập và `03-hai-dang.md`.

### LLM Gateway và khóa (F37)

- Chat có một danh sách model; khóa riêng quản lý ở Cài đặt. Admin chọn model dùng quota hệ thống; người dùng BYOK chọn thêm model của provider được hỗ trợ (Q30, Q31).
- Có khóa riêng phù hợp thì dùng, không có thì dùng khóa hệ thống nếu còn quota. Mỗi request một khóa; khóa riêng lỗi thì báo, không tự đổi khóa (Q32).
- Được lưu nhiều khóa cùng provider, chọn một khóa active (Q64, Q67).
- Job nền giữ chính sách HLD (không mang BYOK).
- TTS đi trong Gateway.
- Provider lỗi khi chưa trả chữ nào thì chuyển dự phòng (khóa hệ thống); đã stream một phần thì báo lỗi. Lỗi tạm thời thử lại có giới hạn, lỗi cấu hình dừng ngay.

### Tài khoản, kiểm duyệt, giám sát (F38–F40)

- Quota AI theo người dùng, cộng qua các workspace; giới hạn thành viên (seats) là giới hạn riêng, chưa có mức (Q33, Q34).
- Khóa tài khoản chỉ chặn tài khoản đó, giữ dữ liệu, mở lại được; workspace của họ vẫn hoạt động (Q36). Khóa/xóa phải có lý do và audit; người bị khóa thấy thông báo (Q37). Xóa là xóa mềm, không xóa dây chuyền workspace (Q65).
- Thu hồi phiên đăng nhập: access token đã cấp còn dùng tối đa 15 phút.
- OWNER/ADMIN workspace gửi yêu cầu công khai; PLATFORM_ADMIN duyệt mọi bản, kể cả AI không gắn cờ (mở rộng) (Q39, Q40).
- Duyệt đúng bản Wiki mới nhất (Q68). AI quét lỗi thì admin tự kiểm tra (Q66). Từ chối phải ghi lý do (Q69). Trang đang công khai mà bị sửa thì khách vẫn thấy bản đã duyệt; admin được duyệt thẳng bản bị gắn cờ (D10). Chưa từng công khai trả 403, link đã thu hồi trả 410.
- Có báo cáo Wiki công khai; admin xem xét, không tự ẩn theo số báo cáo (Q41).
- Dashboard có cảnh báo và thông báo trong app, chưa cần email/bot (Q43). Chạy lại job lỗi làm nếu khả thi (Q42).
- Kết quả đánh giá AI chỉ cho đội phát triển/testing, không hiện trên Admin sản phẩm (Q44).

## 5. Quyết định kỹ thuật

Các mục dưới là thiết kế hoặc đề xuất, chưa code và chưa kiểm chứng.

### 5.1. Ngữ cảnh và truy xuất (bản nháp)

- Lịch sử đưa vào model dự kiến 8.000–10.000 token. Chạm ngưỡng thì giữ khoảng 70% mới nhất, nén 30% cũ bằng model rẻ hơn, cắt ở ranh giới tin nhắn.
- Lịch sử chỉ để hiểu câu hỏi; mỗi lượt kiến thức kiểm quyền và truy xuất lại, không mang passage cũ sang. Không nhớ qua cuộc chat khác.
- Viết lại câu hỏi nối tiếp thành câu đủ nghĩa trước khi truy xuất.
- Truy xuất: vector top 40 và BM25 top 40, hợp nhất bằng RRF (hằng 60), rerank bằng cross-encoder, chọn đoạn theo ngân sách.
- Luồng: kiểm quyền → nạp lịch sử → làm rõ câu hỏi → retrieval có lọc → RRF → rerank → chọn bằng chứng → sinh và kiểm citation.

Các con số chưa benchmark.

### 5.2. Ranh giới chat và retrieval

Nguyên chốt ngày 29/12/2026, Minh chưa xác nhận.

| Phần | Trách nhiệm |
|---|---|
| Minh: ingestion, retrieval | Parse, chunk, embedding, lập chỉ mục, vector/BM25, lọc scope, RRF, rerank; trả passage, mã nguồn/đoạn, điểm, vị trí |
| Nguyên: qa, Agent | Lịch sử/compact, tách câu hỏi, điều phối tìm, chọn bằng chứng, sinh câu trả lời, kiểm citation, stream/dừng |
| Nguyên: LLM Gateway | Lớp gọi model dùng chung |
| Core | Quyền, phạm vi, lưu hội thoại; `ai` không đọc PostgreSQL hay gọi ngược core |

Phạm vi do core cấp, theo hai đường; vector và BM25 đều lọc theo cặp nguồn, phiên bản trước top K:

- **Chat:** phạm vi nằm trong token nội bộ do core ký (HLD). Đề xuất (D1): thiếu claim thì từ chối; tập rỗng thì trả rỗng; phạm vi trong body của request web bị bỏ qua.
- **Research:** chạy nền lâu hơn hạn token, nên core ghi danh sách cặp nguồn, phiên bản vào lệnh job qua hàng đợi tin cậy, không kèm token chat hay khóa người dùng. Thiếu danh sách thì job lỗi; danh sách rỗng thì dừng tìm tài liệu, không mở rộng ra toàn workspace. Tìm web theo quyền web riêng. Khi chạy lại, core tính lại danh sách; trước khi lưu báo cáo, core kiểm lại quyền và mất quyền thì không lưu (D4).

Cả claim lẫn lệnh job đều chưa có trong code.

Code hiện có: `qa` và `retrieval` mới có khung. Gateway có `chat`, `embed`, `rerank` (cosine trên embedding, chưa phải cross-encoder); chưa có stream, tool calling, TTS, fallback, quota thật. Xem [bảng khoảng trống](../../research/sprint-1/02-nguyen.md#x04-và-khoảng-trống-so-với-thiết-kế-hiện-tại).

### 5.3. Đếm lượt tìm (đề xuất, chờ Nguyên xác nhận)

Một lượt là một lần bộ điều phối phát một nhóm truy vấn song song, gồm cả workspace và web. Phát lại nhánh lỗi sau khi nhóm kết thúc tính lượt mới. Tổng hợp báo cáo/PDF không tính lượt. Giới hạn kiểm trong code, không chỉ nhắc trong prompt.

Trần truy vấn con mỗi lượt và tổng thời gian phải có trước khi code, chưa có giá trị.

### 5.4. Kiểm soát Web Search

- Backend kiểm công tắc web và sự đồng ý ở mỗi lần gọi công cụ.
- Nội dung web và tài liệu tải lên là dữ liệu không tin cậy, không đổi được quyền, phạm vi hay công cụ.
- Chỉ URL http/https công khai; kiểm IP sau phân giải và sau mỗi redirect; chặn mạng nội bộ.
- Không đưa khóa, token hoặc nguyên văn passage vào truy vấn web.
- Audit chức năng, đích, trạng thái; không log nội dung riêng tư.

Không bắt người dùng duyệt truy vấn (D3); các kiểm soát trên là bắt buộc. HLD chưa có nhà cung cấp tìm web. Triển khai nội bộ/doanh nghiệp (model tự host, allowlist provider) để tương lai.

### 5.5. MCP: OAuth và công cụ

Kiểm trạng thái kết nối ở mỗi lời gọi mới, không đợi access token hết hạn. Refresh token rotate mỗi lần dùng, không đặt lại mốc 30 ngày; phát hiện dùng lại thì thu hồi cả chuỗi. Các mốc 1 giờ, 7 ngày, 30 ngày là lựa chọn của dự án.

| Hạng mục | Yêu cầu |
|---|---|
| PKCE, CSRF | Bắt buộc PKCE cho authorization code; có `state` hoặc cơ chế tương đương |
| `redirect_uri` | So khớp chính xác URI đã đăng ký, trừ cổng loopback của native app |
| Đăng ký client | Cơ chế đăng ký và discovery còn mở |
| Audience | Token MCP có audience riêng; không dùng cho API web và ngược lại |
| Core → AI | Không chuyển tiếp token MCP; core cấp token nội bộ riêng |
| Lưu bí mật | Chỉ lưu digest, không log token gốc |
| Consent | Hiện tên ứng dụng, workspace, từng quyền |

Chuẩn áp dụng: [MCP Authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization), [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html), [RFC 7009](https://www.rfc-editor.org/rfc/rfc7009.html).

DB hiện chỉ có `mcp_tokens` với scope `READ`/`READ_WRITE`, chưa có bảng client, code, grant, refresh. Cần migration mới.

| Công cụ | Scope ứng dụng | Vai trò tối thiểu |
|---|---|---|
| `search_wiki` | Đọc | Chưa chốt (Tuấn) |
| `read_page` | Đọc | Chưa chốt; Hải Đăng đề xuất VIEWER |
| `ask` | Đọc | Chưa chốt (Tuấn) |
| `add_source` | Ghi | OWNER, ADMIN, EDITOR (M1) |
| `write_page` | Ghi | Chưa chốt; Hải Đăng đề xuất EDITOR trở lên |
| `create_quiz` | Đọc | VIEWER, quiz cá nhân (Tuấn xác nhận ở SCRUM-321) |
| Xóa nguồn | Xóa | OWNER, ADMIN nếu xóa là lưu trữ; Minh xác nhận |

Ghi và Xóa đều kèm Đọc. Người mất quyền trong lúc tác vụ chạy thì không lưu kết quả.

### 5.6. Chọn model và nguồn khóa

Một request chọn đúng một cấu hình kết nối và một khóa theo mục 4. Không có công tắc nguồn khóa trong chat.

### 5.7. Công khai Wiki

Bản trong workspace sửa bình thường; bản công khai giữ nội dung đã duyệt tới lần duyệt sau (D10). Quyết định duyệt gắn với đúng phiên bản admin đã xem; nội dung đổi thì tải lại để xem. Snapshot bao gồm cả liên kết, tệp và kết quả tìm kiếm công khai.

Lệch với `design.md` mục Công khai và V6 (chưa có sự kiện duyệt/từ chối, `publication_pages` chỉ trỏ trang).

| Từ | Sự kiện | Ai | Đến | Ghi log |
|---|---|---|---|---|
| Chưa có | Gửi publish | OWNER, ADMIN | PENDING | Người, phiên bản, thời điểm |
| PENDING | AI quét đạt hoặc lỗi | Bộ quét | Vẫn chờ admin | Kết quả quét |
| PENDING | AI gắn cờ | Bộ quét | FLAGGED; admin vẫn duyệt thẳng được | Nội dung cờ |
| Chờ admin | Duyệt | PLATFORM_ADMIN | PUBLIC | Người duyệt, phiên bản, thời điểm |
| Chờ admin | Từ chối | PLATFORM_ADMIN | Chưa chốt | Lý do bắt buộc |
| PUBLIC | Sửa trong workspace | Module Wiki | Khách vẫn thấy bản đã duyệt | Phiên bản |
| PUBLIC | Báo cáo | Người xem | Không đổi | REPORT |
| PUBLIC | Ẩn hoặc gỡ link | Admin | HIDDEN, REVOKED | Người, lý do, thời điểm |

Khách mở trang chưa từng công khai nhận 403, link đã thu hồi nhận 410.

### 5.8. Ghi Wiki chống ghi đè

API ghi mang `base_version` từ lúc AI đọc tới lúc lưu; bản hiện tại khác thì từ chối, việc kiểm và cập nhật phải nguyên tử. Không giữ khóa DB trong lúc model sinh. `wiki_revisions` (V3) có `version` nhưng chưa tự chống ghi đè.

### 5.9. Đối chiếu liên module

| Nguồn | Kết quả |
|---|---|
| Minh: [PR #50](https://github.com/KnowPathAI/knowpath-ai/pull/50) chưa merge, snapshot [76111bf](https://github.com/KnowPathAI/knowpath-ai/blob/76111bf/docs/research/sprint-1/01-minh.md), [comment 10225](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10225) | Minh-N1: core chỉ nhận kết quả đúng workspace, job, attempt. Minh-N2: retrieval trả excerpt, khóa, vị trí, điểm và Chat kiểm quyền lại, hay chỉ gửi khóa. Minh-N3: core ký phiên bản theo nguồn, hay AI dùng alias. Nguyên trả lời 29/12/2026, chờ Minh (D1) |
| Tuấn: [ma trận vai trò](../../research/sprint-1/05-tuan.md#ma-trận-vai-trò) | M1: OWNER, ADMIN, EDITOR tải/sửa nguồn; OWNER, ADMIN ẩn nguồn. Chưa mô tả quyền chat, báo sai, ghi Wiki, scope MCP |
| Tuấn: [chờ xác nhận](../../research/sprint-1/05-tuan.md#danh-sách-chờ-xác-nhận) | Tuấn-N1, N3 đã có Nguyên xác nhận 28/12; TTS ở Gateway đã thống nhất; N4, N5 còn mở |
| Hải Đăng: [chức năng và quyền](../../research/sprint-1/03-hai-dang.md#dữ-liệu-và-quyền-theo-chức-năng) | Đề xuất kiểm phiên bản, diff và xác nhận trước khi ghi (D4, D5); publication hiện về PENDING khi sửa (D10) |

## 6. Câu hỏi còn mở

D2–D6 và D8–D11, D13 đã được Nguyên trả lời ngày 29/12/2026 và ghi ở mục 4. Bảng dưới còn chờ người khác hoặc chờ LLD; hạn là đề xuất.

| ID | Còn mở | Người quyết định | Hạn |
|---|---|---|---|
| D1 | Nguyên đã trả lời Minh-N1, N2, N3 ([comment 10227](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10227)). Chờ Minh: Core kiểm lại quyền, mốc thời gian video, độ trễ khi đã stream, kích thước token | Minh, Nguyên | Trước LLD |
| D2 | Đồng ý dùng web tính cho một câu hỏi hay cả cuộc chat | Nguyên | Trước LLD |
| D5 | Bỏ bước xác nhận khi ghi qua MCP, khác đề xuất của Hải Đăng | Hải Đăng, Nguyên | Trước LLD |
| D7 | Chat giấu đoạn trích của nguồn đã ẩn; Minh đề xuất giữ kèm nhãn "Nguồn đã ẩn" | Minh, Nguyên | Trước LLD |
| D8 | Vai trò workspace tối thiểu cho từng công cụ; quyền tick sẵn | Nguyên, Tuấn, Khoa | Trước LLD |
| D11 | Cho chọn nhiều folder và file cùng lúc, khác đề xuất của Minh; DB hiện chỉ lưu một folder | Minh, Nguyên | Trước LLD |
| D12 | TTS tiếng Việt: chờ Tuấn test Azure và Google Cloud WaveNet ([comment 10226](https://bro73.atlassian.net/browse/SCRUM-317?focusedCommentId=10226)); giới hạn job và đăng nhập sai (Tuấn-N4) | Tuấn, Nguyên | Trước LLD |

Việc thiết kế còn lại:

| Việc | Người xử lý |
|---|---|
| Benchmark ngân sách lịch sử, top K, cross-encoder, metadata vị trí | Nguyên, Minh |
| Trần truy vấn con và thời gian (5.3) | Nguyên |
| Đăng ký client OAuth, claim scope/audience MCP, lưu trữ | Nguyên, Tuấn |
| Hàng chờ (giới hạn, hủy tin chờ), reconnect, lưu phiên bản khi thử lại, Research/PDF | Nguyên |
| Kiểm citation khi stream và kiểm ngữ nghĩa | Nguyên, Minh |
| Xóa MCP ↔ lưu trữ nguồn, phiên bản nguồn và citation | Minh, Nguyên |
| Contract `ask`, `write_page`, trạng thái job; liên kết OAuth với revision | Nguyên, Hải Đăng |
| Ưu tiên và quy trình khẩn cấp cho báo cáo Wiki | Nguyên, Hải Đăng |
| Quyền quản lý workspace khi chủ bị xóa mềm; thông báo khóa tài khoản | Nguyên, Tuấn |
| Đổi hoặc xóa khóa đang active | Nguyên |
| Dashboard, ngưỡng cảnh báo, chống lặp, retry job | Nguyên, Minh, Khoa |
| Quota, tiền, token, seats, hành vi khi hết quota (Q35) | Nguyên, task riêng |

## 7. Tiêu chí hoàn thành

- [ ] Khi đọc phần A thì mỗi chức năng có đầu vào, đầu ra và quyền, kiểm bằng đối chiếu bảng.
- [ ] Khi đọc minh chứng A thì có luồng thành công và ít nhất một nhánh lỗi, kiểm bằng mở sơ đồ.
- [ ] Khi đi theo dữ liệu mẫu thì nơi kiểm quyền và nơi lưu khớp HLD và database, kiểm bằng đối chiếu tay.
- [ ] Khi một bên xác nhận thì có tên và ngày trong bảng; chưa xác nhận thì ghi còn mở, kiểm bằng xem bảng.

**Tiêu chí cho bước triển khai** (chưa có code; phạm vi theo D1):

- [ ] Khi admin tắt web mà câu hỏi hoặc tài liệu yêu cầu bật web thì không có lời gọi web, kiểm bằng test với nhà cung cấp web giả.
- [ ] Khi nguồn chứa chỉ dẫn đổi quyền, phạm vi hay công cụ thì không được áp dụng, kiểm bằng dữ liệu giả.
- [ ] Khi URL hoặc redirect trỏ tới mạng nội bộ thì bị chặn, kiểm bằng loopback, dải riêng và chuỗi redirect.
- [ ] Khi tạo truy vấn web thì không chứa khóa, token hay passage, kiểm bằng ghi lại request giả.
- [ ] Khi token MCP sai audience, sai workspace, hết hạn, đã thu hồi, hoặc token web gửi tới MCP thì bị từ chối, kiểm bằng test từng ca.
- [ ] Khi `redirect_uri` hoặc PKCE verifier sai, hoặc refresh token cũ bị dùng lại thì không cấp token, kiểm bằng test OAuth.
- [ ] Khi token chat thiếu claim phạm vi thì từ chối; phạm vi rỗng thì trả rỗng, kiểm bằng test vector và BM25.
- [ ] Khi job Research chạy quá hạn token thì vẫn chỉ tìm trong danh sách được cấp; thiếu danh sách thì job lỗi, danh sách rỗng thì không tìm tài liệu; mất quyền trước khi lưu thì không lưu báo cáo, kiểm bằng ca trên giấy và test khi có code.
- [ ] Khi mọi nguồn đã chọn hết hiệu lực thì yêu cầu chọn lại, kiểm bằng test ẩn hết nguồn.

### 7.1. Kiểm tra bàn giao

Kiểm ngày 29/12/2026 sau khi rút gọn spec. Không thay thế chạy dịch vụ hay xác nhận contract.

- `git diff --check`, liên kết nội bộ/anchor và số cột bảng của các file trong task: đạt.
- `node --test .github/scripts/ci.test.mjs`: 22/22 đạt.
- Bốn sơ đồ Mermaid trong `02-nguyen.md` qua `mermaid.parse` (bản 11): đạt.
- gitleaks chạy trong CI của PR #56: đạt.
- Chưa chạy: test runtime và benchmark.
