# Hỏi đáp và nền tảng AI

Nguyên · [S1.04 · SCRUM-317](https://bro73.atlassian.net/browse/SCRUM-317) do Minh duyệt · [S1.05 · SCRUM-318](https://bro73.atlassian.net/browse/SCRUM-318) do Khoa duyệt · [Kế hoạch](README.md)

Đối chiếu đủ mục **Việc cần làm** của [phần A](https://bro73.atlassian.net/browse/SCRUM-317) và [phần B](https://bro73.atlassian.net/browse/SCRUM-318). Các gợi ý dưới đây chỉ là điểm bắt đầu.

## Phần A — Phân tích module

> Cập nhật theo phỏng vấn Nguyên ngày 29/12/2026 đến Q78, xác nhận cuối Q44/Q72 và điều chỉnh Research 50 lượt. [Spec chi tiết](../../specs/chat/scrum-317-chat-mcp-gateway-admin.md) ghi quyết định và phần còn mở. Yêu cầu sản phẩm bao quát **cả kỳ dự án**; SCRUM-317 bàn giao phân tích, chưa triển khai code. Đã đối chiếu tài liệu Tuấn/Hải Đăng trên dev `e024048`, kế thừa xác nhận N1/N3 mà Tuấn dẫn; **các contract còn lại chưa được xác nhận đầy đủ, chưa kiểm chứng thực nghiệm**. Dữ liệu ví dụ là giả định; đề xuất kỹ thuật không phải hành vi đã chạy.

**Người dùng:** thành viên workspace (OWNER, ADMIN, EDITOR, VIEWER), PLATFORM_ADMIN, và client bên ngoài nối qua MCP.

**Mục tiêu:** trả lời câu hỏi trong phạm vi nguồn được phép, có trích dẫn kiểm tra được; thiếu bằng chứng thì nói rõ.

**Trong phạm vi sản phẩm:** F13 chat có trích dẫn, F14 chọn nguồn, F16 Agent tự điều phối trong chat, F36 MCP, F37 provider/BYOK/Gateway, F38 quản lý tài khoản, F39 kiểm duyệt công khai, F40 monitoring và X04 xác thực liên service. Có Web Search và Research mode trong kỳ dự án, ghi rõ là mở rộng so với DOCX gốc.

**Xác nhận cuối của Nguyên:** Q72 giữ báo câu trả lời/citation sai; người dùng chủ động gửi riêng câu hỏi, câu trả lời/citation được báo và lý do, người xử lý chỉ xem gói đó. Q44 kết quả evaluation chỉ cho đội phát triển/testing, không hiển thị trên Admin sản phẩm. Nghiên cứu quota/tiền/token/API/seats chi tiết là task riêng làm sau, chưa có mã Jira; quota AI theo người dùng đã chốt, không phải quota chung workspace. Vòng phỏng vấn nghiệp vụ đã kết thúc; phần contract/nghiên cứu/kiểm chứng còn mở không phải tính năng đã chạy.

**Ngoài phạm vi:** parse và tách đoạn nguồn (`ingestion`), thuật toán truy xuất (`retrieval`), ghi revision Wiki (`wiki`), đăng nhập và thành viên (`auth`, `workspace`), tạo slide và video (`generation`).

**Ranh giới:** Minh làm parse/chunk, embedding và hybrid retrieval/RRF/rerank; Nguyên làm lịch sử/compact, hiểu và tách câu hỏi, điều phối tìm kiếm, tổng hợp/citation, stream/dừng và Gateway. Wiki của Hải Đăng là tính năng riêng, không tự đưa thành nguồn chat. `qa` và `retrieval` cùng service Python, không mặc định phải gọi HTTP giữa hai module.

| Module | Đầu vào và bên cung cấp | Đầu ra và bên sử dụng | Phụ thuộc cần xác nhận |
|---|---|---|---|
| chat / Agent / Research | Câu hỏi, model, nguồn chọn và đồng ý web (web qua core); lịch sử (core); bằng chứng (retrieval/web) | Câu trả lời/báo cáo, citation, tiến độ và trạng thái; Research có PDF; core lưu | Minh: scope/passages/locator/revision. Tuấn: quyền. Contract Web/PDF còn thiết kế |
| mcp | OAuth hoặc token thủ công, workspace/quyền, tên tool và tham số (ứng dụng ngoài) | Kết quả/citation hoặc lỗi; tác vụ lâu trả mã/trạng thái để lấy kết quả sau | Tuấn: OAuth/quyền. Minh: source/job. Đăng: AI Wiki và revision; không tạo chat trên web |
| llm-gateway | Yêu cầu chat, embedding, rerank, TTS (qa, ingestion, retrieval, wiki agent, generation) | Kết quả, số token, hoặc mã lỗi (module gọi) | Đã có chat, embed, rerank (SCRUM-304); chưa có stream, gọi công cụ, TTS |
| admin | Tài khoản, provider/model, yêu cầu publish/report công khai, sự kiện vận hành | Cấu hình, lý do/audit, quyết định công khai, dashboard và thông báo sự cố | Tuấn: auth/workspace. Đăng: Wiki. Minh: job. Khoa: thông báo; eval CI chỉ cho đội phát triển/testing |

### Dữ liệu và quyền theo chức năng

`core` kiểm quyền cho mọi request. `ai` kiểm token nội bộ do core ký và dùng workspace/phạm vi tin cậy trong token; không lấy quyền từ prompt hoặc tự truy cập PostgreSQL ([HLD mục 5](../../hld.md)). [Ma trận Tuấn](05-tuan.md#ma-trận-vai-trò) đã có: OWNER/ADMIN/EDITOR tải lên/sửa nguồn; chỉ OWNER/ADMIN ẩn/lưu trữ nguồn theo M1. Ma trận chưa mô tả đủ chat/báo sai/ghi Wiki và scopes MCP; không tự suy các quyền đó từ quyền generation. Xem đối chiếu spec mục 5.13.

| Module / chức năng | Dữ liệu mẫu đầu vào | Đầu ra dự kiến | Điều kiện truy cập và nơi kiểm tra | Khi bị từ chối |
|---|---|---|---|---|
| F13 / hỏi | Lan hỏi "Ngày thi là ngày nào?" tại W1 | "12/05", citation S7/C2/trang 4 | Core kiểm người dùng/quyền nguồn; retrieval lọc phạm vi ở cả vector và BM25 | Không gọi AI khi không có quyền; thiếu bằng chứng thì nói rõ phần thiếu |
| F13 / lịch sử | Hội thoại T1 do Lan tạo | Tin nhắn/trạng thái, citation còn dùng được | Core kiểm chủ chat và quyền workspace hiện tại; PLATFORM_ADMIN không đọc chat của người khác | Không trả nội dung chat riêng |
| F14 / phạm vi | Nhãn folder F1 hoặc file S7 | Chỉ bằng chứng trong nguồn chọn; folder gồm folder con | Core chốt nguồn/model khi gửi, kiểm quyền/trạng thái khi thực thi | Nguồn chọn duy nhất mất thì yêu cầu chọn lại, không tự mở rộng |
| F16 / tìm bổ sung | Câu hỏi cần nhiều bằng chứng | Đổi/tách truy vấn, giữ nhánh thành công, tổng hợp có citation | Chat thường tối đa 3 lượt tìm tổng, dừng sớm; không tự đọc lân cận/cả trang | Hết lượt thì trả phần có bằng chứng, không coi timeout là thông tin không tồn tại |
| Research / Web | Yêu cầu nghiên cứu; có thể chưa tải tài liệu | Báo cáo trong chat, có citation, tải PDF | Tối đa 50 lượt tìm tổng; web chỉ khi admin cho phép và người dùng đồng ý | Web bị tắt thì không dùng; thiếu nguồn không tự bật web |
| Q72 / báo đáp án sai | Người dùng chủ động gửi câu hỏi, câu trả lời/citation được báo và lý do | Báo cáo để người có quyền xử lý xem đúng gói nội dung đã gửi | Core kiểm người gửi sở hữu nội dung và quyền xử lý theo ma trận; không cho mở cả chat từ báo cáo | Không gửi hộ nội dung chat của người khác hoặc mở rộng quyền đọc lịch sử |
| F36 / kết nối | OAuth hoặc token thủ công; một workspace/kết nối | Quyền Đọc/Ghi/Xóa được cấp riêng; token thủ công chọn hạn | Core giới hạn trong quyền thành viên; OAuth tự refresh, thu hồi chặn lời gọi mới | Hết quyền/hạn/thu hồi thì từ chối; không đồng bộ hội thoại MCP vào chat web |
| F36 / ghi Wiki | Ứng dụng ngoài gửi yêu cầu và nguồn | AI Wiki KnowPathAI sinh/sửa, core lưu revision | Chỉ luồng B; có quyền ứng dụng và thành viên; mang phiên bản đã đọc để chống ghi đè | Trang đổi sau khi AI đọc thì không ghi đè, báo thử lại với bản mới nhất |
| llm-gateway / gọi model | `ChatRequest` có `workspace_id`, `user_id`, model | Văn bản, số token | Chỉ nhận request nội bộ từ core hoặc worker; `ai` | `llm_config_invalid` |
| admin / provider | Provider, model, mục đích, thứ tự dự phòng | Cấu hình đã lưu, ghi audit | PLATFORM_ADMIN; core | Lỗi quyền |
| F38 / khóa hoặc xóa tài khoản | Tài khoản A, lý do thao tác | Trạng thái tài khoản, audit người/thời điểm/lý do | PLATFORM_ADMIN; chỉ tài khoản bị khóa ngừng dùng, workspace chung vẫn hoạt động; xóa mềm theo quy ước hệ thống | Không tự khóa/xóa dây chuyền workspace hoặc thêm chuyển chủ |
| F39 / publish Wiki | Yêu cầu công khai trang mới nhất | Admin duyệt hoặc từ chối ghi lý do | AI hỗ trợ quét; lỗi quét thì admin tự kiểm; mọi publish/cập nhật đều admin duyệt cuối | Không tự công khai bản chưa duyệt hoặc duyệt bản gửi cũ khi đã có bản mới |
| F39 / report công khai | Người xem báo cáo Wiki công khai | Admin xem xét/gỡ hoặc ẩn link theo quyết định | Không tự ẩn chỉ vì có báo cáo; nguồn thô ẩn mặc định theo DOCX | Không biến report thành quyền đọc nguồn riêng tư |
| F40 / monitoring | Usage, latency/token/cost, hạ tầng, trạng thái job | Dashboard và thông báo sự cố trong app; retry job lỗi nếu khả thi | PLATFORM_ADMIN; ngưỡng/chống lặp còn thiết kế; evaluation chỉ cho đội phát triển/testing | Phân biệt chưa có dữ liệu với lỗi lấy số liệu; không hiển thị eval CI trên Admin sản phẩm |
| admin / audit | Lọc theo người và thời gian | Danh sách sự kiện | PLATFORM_ADMIN; core | Lỗi quyền |

### Tình huống cần phân tích

**Dữ liệu ví dụ.** Workspace W1 có nguồn S7 "Đề cương môn học", đoạn C2 ở trang 4: "Ngày thi là 12/05". Lan là VIEWER của W1.

**Câu có nguồn:** Lan hỏi "Ngày thi là ngày nào?".

| Bước | Bên xử lý | Việc | Dữ liệu |
|---|---|---|---|
| 1 | core | Kiểm đăng nhập, thành viên W1, quota | Lan, W1 |
| 2 | core | Lưu tin M1 và cấu hình nguồn/model lúc gửi; gọi `ai` với token nội bộ, lịch sử/tóm tắt, scope tin cậy | M1, W1, nguồn chọn |
| 3 | ai (qa) | Dùng lịch sử hiểu câu nối tiếp, điều phối tìm; chat thường tối đa 3 lượt, không có công tắc QA/Agent | câu hỏi đã làm rõ |
| 4 | ai (retrieval) | Lọc quyền/phạm vi trước khi tìm, hybrid/RRF/rerank; trả bằng chứng và locator | S7, C2, trang 4 |
| 5 | ai (gateway) | Gọi model, truyền dần câu trả lời | prompt, C2 |
| 6 | core | Chuyển tiếp qua SSE tới web | từng phần văn bản |
| 7 | core | Lưu câu trả lời hoàn chỉnh và trích dẫn, cộng token đã dùng | M2 → S7/C2 |

**Câu không đủ bằng chứng:** Lan hỏi "Lệ phí thi là bao nhiêu?". Sau tìm lại trong ngân sách, chưa có đoạn nào hỗ trợ. Trả lời rõ chưa tìm thấy thông tin đó trong nguồn chọn; có phần nào đủ bằng chứng thì trả phần ấy, không bịa phần thiếu, không tự tìm web. Cách tính usage/quota chi tiết ở task riêng.

**Lịch sử và citation:** lịch sử/tóm tắt chỉ giúp hiểu câu hỏi, không mang nguyên passage/tool output cũ sang làm bằng chứng. Mỗi lượt kiến thức tìm và kiểm quyền lại. Mỗi nhận định về nguồn cần citation hỗ trợ; hai nguồn mâu thuẫn thì nêu cả hai, phép tính từ số liệu nguồn phải trích đầu vào/nêu cách tính nhưng vẫn có thể sai. Bấm citation xem đoạn trích, bấm tiếp mở đúng trang/mốc video. Nguồn xóa hoặc citation không còn dùng được thì chat cũ giữ nguyên, citation xám và không hiện đoạn trích cũ.

**Ngữ cảnh kỹ thuật còn là nháp:** ngân sách lịch sử 8–10k token, giữ khoảng 70% gần nhất và compact 30% cũ bằng model rẻ; retrieval top 40 vector + 40 BM25, RRF hằng 60 rồi cross-encoder. Đây chưa phải kết quả benchmark; số đoạn đưa vào prompt còn phải theo ngân sách. Xem spec mục 5.1–5.2, không hiểu thành Nguyên tự làm bộ máy retrieval của Minh.

**Trong lúc chạy:** gửi thêm thì tin mới hiện chờ và xử lý tuần tự; đổi nguồn/model trên UI không đổi tin đã gửi. Bấm dừng giữ phần đã hiện và nhãn "Đã dừng". Mất mạng/reload không tự hủy hoặc sinh request trùng; backend xử lý có giới hạn và lưu kết quả. Lỗi sau khi đã stream thì giữ phần dở có trạng thái lỗi/chưa hoàn tất, cho thử lại, không nối bằng provider khác. Hỏi folder dùng nguồn ready, không tự báo danh sách file chưa ready; chỉ giải thích khi người dùng hỏi/chọn đúng file chưa dùng được.

**Research:** có thể chỉ dùng web khi chưa có nguồn tải lên, nhưng admin phải cho phép và người dùng đồng ý qua Web Search. Tối đa 50 lượt tìm tổng, đủ bằng chứng dừng sớm; không đồng nhất lượt tìm với tổng tool call/model call. Hết ngân sách thì tổng hợp phần đã có bằng chứng và nêu phần chưa hoàn tất. Báo cáo có đề mục/citation hiện trong chat và tải được PDF; không tự ghi Wiki. Còn thiết kế trần truy vấn con/thời gian, lưu báo cáo/file và xử lý render, chưa kiểm chứng hiệu năng ở mức 50.

#### Quyền và thu hồi token MCP

| Quyền ứng dụng | Đọc/tìm/hỏi | Ghi Wiki/thêm nguồn | Xóa nguồn |
|---|---|---|---|
| Đọc | Được trong quyền thành viên/phạm vi được cấp | Không | Không |
| Ghi | Theo quyền đã được cấp | Được nếu thành viên/module cho phép | Không tự có |
| Xóa | Theo quyền đã được cấp | Không suy thêm quyền ghi khác | Cần cấp riêng và quyền nghiệp vụ; xóa mềm theo quy ước chung |

- Bảng trên là quyền nghiệp vụ đã trao đổi, không phải enum schema đã triển khai. DB hiện `READ`/`READ_WRITE`, chưa tách Xóa và chưa có đầy đủ mô hình OAuth grant/code/refresh.
- OAuth redirect sang KnowPathAI để đăng nhập/cấp quyền, chọn một workspace và quyền được phép. Cấu hình thời hạn do agent chọn theo ủy quyền: access 1 giờ, refresh idle 7 ngày, tuyệt đối 30 ngày từ lần cấp quyền; rotate mỗi refresh không đặt lại mốc 30 ngày. Đây là thiết kế, không phải chuẩn bắt buộc các con số.
- Token thủ công cho chọn hạn; không tự dùng thời hạn OAuth hoặc coi mặc định 90 ngày/không hết hạn đã được Nguyên xác nhận. Token bí mật chỉ hiện lúc cấp; không đưa token/khóa vào log.
- Mỗi lời gọi mới, core kiểm quyền hiện tại, phạm vi, hạn và trạng thái kết nối/token. Chủ token và OWNER/ADMIN workspace được thu hồi truy cập tương ứng theo Q24; đối chiếu ma trận Tuấn khi tích hợp. Thu hồi chặn lời gọi mới/refresh; tác vụ đã nhận hợp lệ tiếp tục đến xong theo Q63, không thêm bước hủy trước lưu chỉ vì kết nối vừa bị thu hồi. Không tự mở rộng quyết định này sang mọi trường hợp mất quyền thành viên/nguồn.
- Tác vụ lâu trả mã/trạng thái để lấy tiến độ/kết quả sau, không báo hoàn thành khi mới nhận. Lấy kết quả sau thu hồi là lời gọi mới, không được dùng kết nối cũ để đọc.
- Ghi Wiki chỉ luồng B: ứng dụng ngoài gửi yêu cầu/nguồn, AI Wiki KnowPathAI sinh/sửa rồi core lưu revision. Mang phiên bản thực sự AI đã đọc; nếu trang mới hơn thì giữ bản mới, báo thử lại, lần thử lại đọc mới nhất. Không nhận Markdown do agent ngoài tự soạn để ghi thẳng và chưa tự merge/retry xung đột.
- `ask` qua MCP không tạo/đồng bộ cuộc chat trên UI KnowPathAI; ứng dụng ngoài giữ hội thoại. Scope đọc/hỏi không tự cấp quyền xem lịch sử chat riêng tư trên web.

#### Quản trị provider, quota và audit

- **Provider/BYOK:** admin chọn model dùng khóa hệ thống; người dùng có khóa riêng được chọn thêm model provider hỗ trợ. Nhiều khóa cùng provider, nút đặt active ở Cài đặt; chat chỉ một danh sách model. Mỗi request dùng một khóa: có khóa riêng phù hợp thì dùng, không có thì hệ thống nếu được cung cấp/còn quota; khóa riêng lỗi báo lỗi, không tự thử khóa khác hoặc chuyển hệ thống.
- **Quota:** tính theo người dùng, cộng qua workspace; seats workspace là giới hạn riêng. Nghiên cứu quota/tiền/token/API/seats tách task sau, chưa chốt mức hạn/kỳ reset/hành vi hết quota hoặc gói trả phí. Không dùng ví dụ trong mock làm mức sản phẩm đã duyệt.
- **Tài khoản:** khóa chỉ ảnh hưởng người bị khóa, giữ dữ liệu/mở lại được; workspace và thành viên khác vẫn hoạt động theo quyền. Admin khóa/xóa nhập lý do và audit; xóa mềm theo quy ước toàn hệ thống, không tự thêm chuyển chủ/xóa workspace dây chuyền. Quyền quản lý workspace có chủ bị xóa đối chiếu auth/workspace, không tự cấp quyền platform admin đọc chat.
- **Công khai:** admin duyệt cuối mọi lần publish/cập nhật, dùng bản mới nhất; bản sửa trong workspace không tự công khai. AI quét lỗi thì admin tự kiểm, không coi lỗi là đã quét đạt. Từ chối chỉ ghi lý do; public report do admin quyết định, không tự ẩn vì số report. Nguồn thô ẩn mặc định. Cơ chế giữ bản công khai đã duyệt và kiểm đúng nội dung mới nhất lúc publish cần thiết kế với Wiki.
- **Monitoring:** dashboard về usage/latency/token/cost, hạ tầng, job và thông báo sự cố trong app; chưa cần email/bot. Retry job lỗi optional nếu khả thi, không tự retry job thành công/đang chạy hoặc tạo trùng dữ liệu. Ngưỡng/chống lặp và nguồn số liệu còn thiết kế. Q44 evaluation chỉ cho đội phát triển/testing, không trên Admin sản phẩm.
- **Audit:** core ghi `audit_events` kèm `request_id`; không ghi khóa hay nội dung nhạy cảm.

#### X04 và khoảng trống so với thiết kế hiện tại

X04 theo HLD: trình duyệt chỉ gọi core; mỗi request đồng bộ core cấp token nội bộ `aud=kpa-internal`, sống 1 phút, mang ngữ cảnh tin cậy; AI kiểm chữ ký/audience/claims. JWT đăng nhập 15 phút là loại khác. Ngoại lệ JWKS chỉ lấy khóa công khai, không cho AI gọi ngược nghiệp vụ core; job/event theo RabbitMQ, không đưa BYOK vào payload.

Các khoảng trống cần giải quyết lúc thiết kế/triển khai, chưa sửa code/schema trong task này:

| Tài liệu/code hiện tại | Khác biệt với yêu cầu đã chốt |
|---|---|
| Mock `qa-admin.md` luôn cả workspace, có các nút tính năng chưa hoạt động | Cần chọn nguồn/nhãn thật, model/nguồn chốt lúc gửi, Agent tự điều phối, Research/Web/PDF và BYOK |
| `chat_messages.mode` có QA/AGENT; chưa có đầy đủ trạng thái request/summary/file báo cáo | Không dùng enum hiện tại làm lý do tạo công tắc QA/Agent; cần thiết kế trạng thái hàng chờ/dừng/lỗi/reload và Research |
| `mcp_tokens` chỉ có scope READ/READ_WRITE | Cần quyền Xóa riêng, OAuth và token thủ công chọn hạn; không sửa migration đã merge |
| `wiki_revisions` có lịch sử; `publication_pages` trỏ trang, chưa chốt snapshot công khai | Lịch sử chưa tự chống ghi đè; phải kiểm bản AI đã đọc và admin duyệt bản mới nhất, không phục vụ bản chưa duyệt |
| Gateway có chat/embed/rerank; qa/retrieval/Wiki phần lớn còn khung | Chưa chứng minh pipeline chạy; rerank hiện cosine embedding, chưa phải cross-encoder theo đề tài; stream/tools/TTS cần hoàn thiện |
| DOCX/DB/mock có báo đáp án sai và eval CI Admin | Q72 giữ báo sai nhưng giới hạn người xử lý xem gói được gửi, không cả chat; Q44 bỏ eval CI khỏi Admin sản phẩm, chỉ giữ cho đội phát triển/testing; DOCX/mock cần đồng bộ nội dung cũ |

#### Khóa người dùng (BYOK): đồng bộ và job nền

| | Gọi đồng bộ (chat, `ask`) | Job nền (ingest, wiki, slide, video) |
|---|---|---|
| Khóa dùng | Khóa của người dùng nếu có, không thì khóa hệ thống | Chỉ khóa hệ thống trong secret của worker |
| Đường đi | core giải mã, gửi kèm request; `ai` chỉ giữ trong bộ nhớ | Không đưa khóa vào payload, log hay DLQ |
| Lỗi khóa | Báo người dùng kiểm tra khóa | Job `FAILED`, báo admin |

#### Ca lỗi của Gateway

| Loại | Ví dụ | Mã hiện có | Xử lý | Bên chịu trách nhiệm |
|---|---|---|---|---|
| Tạm thời | Timeout, 429, 503 | `llm_timeout`, `llm_provider_error` | Chat: chuyển provider dự phòng nếu chưa trả chữ nào, không có thì báo lỗi để hỏi lại. Job: thử lại 3 lần rồi `FAILED` | gateway, core |
| Cấu hình | Sai khóa, sai tên model | `llm_config_invalid` | Dừng ngay, không thử lại | admin hoặc người nhập khóa |

Chat đang stream mà lỗi thì core gửi sự kiện lỗi và không lưu phần dở như câu trả lời hoàn chỉnh.

**TTS** đi trong LLM Gateway (chốt ngày 28/12, comment trên SCRUM-317). Đầu ra là file âm thanh và mốc thời gian từng từ nếu model có; không có thì phụ đề chia theo câu.

## Phần B — Nghiên cứu và đề xuất

So sánh RAG trực tiếp với quy trình dùng agent, cách truyền phản hồi và kiểm chứng trích dẫn. Nêu cách giới hạn chi phí, xử lý timeout và đo tỷ lệ câu trả lời có bằng chứng.

| Quyết định | Phương án A | Phương án B | Tiêu chí so sánh | Lựa chọn và lý do | Hạn chế |
|---|---|---|---|---|---|
| … | … | … | … | … | … |

Mô tả nguyên lý thuật toán bằng một ví dụ, cách tích hợp với kiến trúc hiện có, rủi ro và phương án dự phòng. Ghi dữ liệu cần dùng, chỉ số và cách đánh giá. Tách kết quả đã kiểm chứng khỏi giả thuyết.

### Nguồn và câu hỏi mở

- Tài liệu gốc, đường dẫn và nhận định được hỗ trợ — …
- Câu hỏi cần chốt, người trả lời và hạn phản hồi — …

## Minh chứng nghiên cứu

### Phần A — Sơ đồ và xác nhận phụ thuộc

Luồng phân tích dưới đây thể hiện dữ liệu qua từng module, nơi kiểm quyền và các nhánh lỗi. Chưa chạy bằng code/model. Thông số quota chi tiết thuộc task riêng; `core` vẫn là nơi kiểm quyền và áp chính sách được cấp.

```mermaid
sequenceDiagram
    actor U as Người dùng
    participant C as core
    participant Q as ai/qa
    participant R as ai/retrieval
    participant W as Web Search
    participant G as LLM Gateway
    U->>C: câu hỏi, nguồn/model, Research nếu chọn, đồng ý web
    C->>C: kiểm người dùng, quyền và phạm vi hiện tại
    alt không được phép
        C-->>U: lỗi, không gọi ai
    else được phép
        C->>C: lưu tin và nguồn/model tại lúc gửi, xếp hàng cùng chat
        C->>Q: token nội bộ, câu hỏi, lịch sử/summary, scope tin cậy
        Q->>Q: hiểu câu nối tiếp, lập truy vấn
        loop tối đa 3 lượt chat thường hoặc 50 lượt Research, dừng sớm khi đủ
            opt có nguồn workspace được phép và sẵn sàng
                Q->>R: truy vấn, scope được cấp
                R-->>Q: passages, score, nguồn/phiên bản, locator
            end
            opt admin cho web và người dùng đã đồng ý
                Q->>W: truy vấn web
                W-->>Q: bằng chứng web và URL
            end
            Q-->>C: tiến độ hoạt động ngắn gọn
            C-->>U: tiến độ
        end
        Q->>G: câu hỏi, lịch sử cần thiết, bằng chứng và cấu hình khóa
        alt BYOK lỗi hoặc lỗi không còn phương án được phép
            G-->>Q: mã lỗi, có thể đã có phần stream
            Q-->>C: lỗi/chưa hoàn tất và phần đã hiển thị
            C->>C: lưu trạng thái lỗi và phần dở
            C-->>U: giữ phần dở, cho thử lại
        else sinh câu trả lời
            Note over Q,G: Hệ thống chỉ fallback trước nội dung đầu; không nối provider sau phần stream
            G-->>Q: câu trả lời/báo cáo được stream
            Q-->>C: nội dung, citation, usage; nêu phần thiếu nếu có
            C-->>U: stream qua SSE
            C->>C: lưu kết quả, citation và usage
            opt Research
                C->>C: điều phối xuất PDF từ đúng báo cáo đã lưu
                C-->>U: báo cáo trong chat và nút tải PDF có kiểm quyền
            end
        end
    end
```

Luồng ghi Wiki qua MCP và thu hồi trong lúc chạy:

```mermaid
sequenceDiagram
    participant A as Ứng dụng ngoài
    participant C as core/MCP
    participant Q as AI Wiki
    A->>C: token, yêu cầu sửa Wiki, nguồn
    C->>C: kiểm token/kết nối, scope, quyền thành viên và nguồn
    C->>C: ghi nhận tác vụ hợp lệ và bản Wiki cơ sở
    C-->>A: mã tác vụ và trạng thái đã nhận
    C->>Q: yêu cầu, nguồn, nội dung/phiên bản đã đọc
    Note over A,C: Kết nối có thể bị thu hồi sau khi tác vụ đã được nhận
    Q-->>C: nội dung đề xuất dựa trên bản cơ sở
    alt trang đã thay đổi sau khi AI đọc
        C->>C: giữ bản mới, không ghi đè
        Note over C: tác vụ báo xung đột, thử lại phải đọc bản mới nhất
    else trang chưa đổi
        C->>C: module Wiki lưu revision, hoàn tất tác vụ đã nhận
    end
    A->>C: lấy trạng thái/kết quả bằng kết nối cũ
    alt kết nối đã bị thu hồi
        C-->>A: từ chối lời gọi mới
    else kết nối và quyền còn hợp lệ
        C-->>A: trạng thái/kết quả hoặc lỗi xung đột
    end
```

Đây là luồng B đã chọn, không có bước nhận Markdown do agent ngoài tự soạn để ghi thẳng. Trường hợp thu hồi kết nối không đồng nghĩa tự hoàn tác thay đổi hoặc quyết định thay cho chính sách mất quyền thành viên/nguồn.

Luồng publish bản mới nhất:

```mermaid
flowchart TD
    A[Chủ Wiki yêu cầu publish hoặc cập nhật] --> B[Lấy nội dung Wiki mới nhất]
    B --> C[AI quét và ghi trạng thái đúng phiên bản]
    C --> D[Admin xem bản mới nhất, kết quả quét hoặc lỗi quét]
    D --> E{Từ chối hay đồng ý?}
    E -->|Từ chối| F[Ghi lý do, không công khai bản mới]
    E -->|Đồng ý| G{Nội dung vẫn là bản admin vừa xem?}
    G -->|Đã thay đổi| B
    G -->|Đúng bản mới nhất| H[Publish đúng nội dung đã được admin duyệt]
```

AI quét lỗi vẫn chuyển admin tự kiểm tra; không có nhánh tự publish khi quét đạt. Cách giữ bản công khai đã duyệt trong khi workspace sửa tiếp cần thiết kế snapshot/revision; không để trang public tự đọc bản sửa chưa duyệt.

| Dữ liệu trao đổi | Bên gửi → bên nhận | Người xác nhận và ngày | Điểm đã thống nhất hoặc còn vướng |
|---|---|---|---|
| Truy vấn, scope tin cậy; trả passage/score/source/phiên bản/locator | qa ↔ retrieval | Nguyên chốt ranh giới 29/12; Minh chưa xác nhận contract | Cho qa gọi nhiều truy vấn trong ngân sách; lọc cả vector/BM25; citation nguồn đổi/xóa phải phát hiện, không hiện trích cũ; cross-encoder chưa có ở Gateway hiện tại |
| Người dùng, workspace, vai trò, OAuth/token và trạng thái hiện tại | auth/workspace ↔ chat, mcp | Đã có ma trận Tuấn trên dev; N1/N3 kế thừa xác nhận Nguyên 28/12 theo tài liệu Tuấn; MCP còn chờ contract | M1 đã chốt quyền tải/sửa và ẩn/lưu trữ nguồn. Chat/báo sai/ghi Wiki và ánh xạ scopes MCP chưa đủ; không tự suy quyền từ generation |
| Yêu cầu/nguồn, bản Wiki cơ sở, kết quả AI/revision | mcp ↔ AI Wiki/core Wiki | Nguyên chọn B và báo xung đột 29/12; Đăng chưa xác nhận contract | AI KnowPathAI sinh/sửa; bản đổi trong lúc chạy thì không ghi đè, thử lại đọc mới nhất; không thêm direct Markdown write |
| Nội dung mới nhất cần duyệt, trạng thái quét, quyết định/lý do | wiki/workspace ↔ admin | Nguyên chốt admin duyệt cuối 29/12; Đăng/Tuấn chưa xác nhận giao diện | Không publish revision gửi cũ khi đã có bản mới; quét lỗi admin tự kiểm; nguồn thô ẩn mặc định |
| Trạng thái job, retry/attempt, lỗi và thông báo trong app | job/admin ↔ notification | Nguyên đồng ý hướng nghiệp vụ; Minh/Khoa chưa xác nhận giao diện | Không retry job thành công/đang chạy, không nhân đôi revision; retry lỗi optional nếu khả thi; chống lặp cảnh báo còn thiết kế |
| Báo cáo Research đã lưu, file PDF, chủ hội thoại và quyền tải | qa/core ↔ bộ xuất PDF/web | Nguyên chốt chat + PDF 29/12; chưa chọn triển khai | Research 50 lượt, báo cáo có citation; không chọn thư viện mới/sandbox trong task phân tích; chưa kiểm chứng export |

#### Bất đồng cần xử lý

Chưa có phản hồi liên module để kết luận đã thống nhất toàn nhóm. Tách lựa chọn nghiệp vụ Nguyên đã chốt khỏi contract chưa được bên sở hữu xác nhận; không dùng thiếu xác nhận để hỏi lại các lựa chọn đã chốt.

| Phụ thuộc và vấn đề | Đề xuất 1 | Đề xuất 2 | Người quyết định | Hạn xử lý | Kết quả hoặc trạng thái |
|---|---|---|---|---|---|
| Phạm vi hỏi khác mock | Luôn cả workspace theo mock | Nhãn workspace/folder/file đúng phạm vi tìm | Nguyên | 29/12 | Đã chốt nhãn/phạm vi, folder gồm folder con; mock cần đồng bộ |
| Quota khác mock | Quota workspace | Quota theo người, seats tách riêng | Nguyên | 29/12 | Đã chốt theo người; quota/tiền/token/API chi tiết để task riêng, chưa có mã |
| Quyền theo vai trò thành viên | Tự ấn định VIEWER/EDITOR | Theo ma trận auth/workspace và quyền module | Tuấn cung cấp ma trận theo Q29 | Chưa có hạn mới cho phần thiếu | Ma trận đã có trên dev, M1 đã xác nhận; chat/báo sai/ghi Wiki và ánh xạ MCP còn thiếu chi tiết |
| Báo đáp án sai và eval CI trên Admin | Hiển thị eval trên Admin, báo sai có thể dẫn vào chat | Eval chỉ cho đội phát triển/testing; báo sai gửi gói nội dung riêng | Nguyên | 29/12 | Đã chốt Q44/Q72; cần đồng bộ mock/DOCX và thiết kế contract quyền đọc báo cáo |
| Ghi/công khai Wiki thiếu contract phiên bản | Chỉ lưu lịch sử rồi ghi lên bản hiện tại | Kiểm bản AI đọc và bản admin xem trước khi lưu/publish | Nguyên chốt hành vi; Đăng tích hợp | Chưa có hạn mới | Hành vi đã chốt, thiết kế cập nhật nguyên tử/snapshot chưa xác nhận |
| Quy trình Wiki liên module | Theo tài liệu Đăng: proposal/xác nhận, kiểm quyền trước ghi, publication về PENDING khi sửa | Theo 317: luồng B; kết nối thu hồi không hủy tác vụ đã nhận; snapshot public mới là đề xuất | Nguyên và Hải Đăng đối chiếu contract | Chưa có hạn mới | Không tự bỏ quy trình xác nhận của Wiki hoặc coi snapshot đã có; phân biệt kết nối, quyền nguồn/thành viên và base version |

#### Cách kiểm chứng bản phân tích

- Khi Lan chỉ chọn S7 thì sơ đồ/đầu vào retrieval giữ đúng S7 và quyền hiện tại, kiểm bằng lần theo bảng dữ liệu và luồng F14; không có nhánh tự mở toàn workspace.
- Khi tìm chưa đủ bằng chứng thì chat thường không vượt 3 lượt và Research không vượt 50 lượt, kiểm bằng đối chiếu quy tắc ngân sách và luồng lặp; chưa kiểm chứng bằng runtime.
- Khi kết nối MCP bị thu hồi sau tiếp nhận thì tác vụ hợp lệ vẫn hoàn tất, còn lời gọi lấy kết quả mới bị từ chối, kiểm bằng sơ đồ MCP; xung đột phiên bản vẫn không được ghi đè.
- Khi Wiki đổi sau khi admin mở thì không publish bản cũ hoặc bản chưa được xem, kiểm bằng nhánh quay lại lấy bản mới nhất trong sơ đồ công khai; lỗi quét không bỏ qua admin.
- Khi đối chiếu Research thì đầu ra có cả báo cáo trong chat và tải PDF, kiểm bằng bảng chức năng/contract cần thiết kế; chưa tạo/chạy thử PDF trong task này.
- Khi người xử lý mở báo sai thì chỉ thấy gói câu hỏi/câu trả lời/citation/lý do người dùng đã gửi và không mở được toàn bộ hội thoại, kiểm bằng đối chiếu bảng quyền/kịch bản truy cập; chưa kiểm chứng runtime.
- Khi đối chiếu Q44 thì Admin sản phẩm không có mục eval CI còn đội phát triển/testing vẫn đo chất lượng AI, kiểm bằng phạm vi/bảng chức năng; mock/DOCX cũ là điểm cần đồng bộ.
- Khi đối chiếu source/code thì các khoảng trống, phần chưa benchmark và người chưa xác nhận vẫn được ghi rõ, kiểm bằng bảng phía trên và spec mục 6; không ghi giả kết quả hoặc xác nhận đồng đội.

### Phần B — Mô phỏng thủ công

Dùng một câu hỏi và hai đoạn nguồn có mã định danh. Viết context, prompt, câu trả lời và gắn từng nhận định với trích dẫn. Bỏ đoạn chứa bằng chứng chính rồi mô phỏng câu trả lời mới.

**Ghi rõ “Mô phỏng — chưa kiểm chứng thực nghiệm”** bên cạnh kết quả giả định. Không cần viết code. Người đọc phải có thể lần theo dữ liệu để kiểm tra lập luận.

| Bước | Đầu vào cụ thể | Quy tắc hoặc phép tính | Đầu ra dự kiến | Giải thích |
|---|---|---|---|---|
| 1 | … | … | … | … |
| 2 | … | … | … | … |
| Ca lỗi hoặc thay đổi đầu vào | … | … | … | … |

Đối chiếu [yêu cầu về lập luận và nguồn tham khảo](00-mau.md#phần-b--mô-phỏng-thủ-công) trước khi gửi.

## Bảo vệ cuối sprint

**Khoa (reviewer B) chấm toàn bộ 100 điểm** theo [quy trình bảo vệ](00-mau.md#bảo-vệ-cuối-sprint). Minh (reviewer A) duyệt phần A và để lại nhận xét trên PR để Khoa đối chiếu.

### Câu hỏi gợi ý

1. Khi nào chọn RAG thay vì fine-tuning?
2. Làm sao phát hiện câu trả lời có citation nhưng nguồn không hỗ trợ nhận định?
3. Khi nào cần agent thay vì một lượt truy xuất và trả lời?

### Biên bản phản biện

Ngày bảo vệ · Người chấm — Khoa · Link Jira · Phiên bản tài liệu

| Câu hỏi thực tế | Tóm tắt câu trả lời | Nhận xét của reviewer | Việc cần bổ sung và hạn |
|---|---|---|---|
| … | … | … | … |

### Kết quả bảo vệ

- Nhận xét của reviewer A (link PR) — …
- Dán [phiếu chấm chung](00-mau.md#phiếu-chấm) đã điền điểm và minh chứng vào đây sau buổi bảo vệ.
- Giải thích được nguyên lý cốt lõi — …
- Kết luận của reviewer B và hạn bổ sung nếu có — …

Cập nhật [minh chứng trên Jira](00-mau.md#checklist-evidence-trên-jira) cho từng phần.
