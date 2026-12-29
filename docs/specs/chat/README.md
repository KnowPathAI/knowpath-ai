# chat

| Thông tin | Nội dung |
|---|---|
| Chủ module | Nguyên |
| Phạm vi code | `services/core` (module chat), `services/ai/app/modules/qa`, `apps/web` (qa) |
| Trạng thái | Đang thiết kế |

## 1. Mục đích và ranh giới

Hỏi đáp có trích dẫn trên nguồn của workspace. Chat điều phối truy vấn và gọi module retrieval để lấy bằng chứng; không tự triển khai parse, tách đoạn hay bộ máy tìm kiếm (`ingestion`, `retrieval`), không ghi revision Wiki (`wiki`).

Spec SCRUM-317 phân tích yêu cầu sản phẩm cho cả kỳ dự án, không chỉ bản đầu. Research mode và Web Search thuộc phần mở rộng cần làm trong kỳ; task SCRUM-317 bàn giao phân tích/tài liệu, chưa triển khai code.

## 2. Quyết định quan trọng

- Q74–Q77: Research mode làm trong kỳ dự án; được dùng riêng web khi chưa tải tài liệu nếu admin cho phép và người dùng đồng ý. Tối đa 50 lượt tìm tổng theo điều chỉnh mới nhất của Nguyên, đủ thì dừng sớm; hết lượt thì tổng hợp phần có bằng chứng/nêu phần thiếu. Báo cáo có đề mục/citation hiện trong chat và tải được PDF; không tự ghi Wiki. Chat thường vẫn 3 lượt; chưa benchmark hiệu năng/chất lượng ở mức 50. Tham khảo WeKnora ở mục 5.12 spec.
- Q72 đã chốt: giữ nút báo câu trả lời/citation sai. Người dùng chủ động gửi riêng câu hỏi, câu trả lời/citation được báo và lý do; bên xử lý chỉ xem gói đó, không được mở toàn bộ chat. Vai trò xử lý theo ma trận quyền Q29.
- F36/Q70, Q71, Q78: hỗ trợ OAuth và token MCP thủ công cho chọn hạn sử dụng; hạn mặc định/lựa chọn không hết hạn chưa được chốt riêng. Hỏi qua MCP không tạo chat tương ứng trên web KnowPathAI; audit/usage vẫn theo luồng hiện có.
- Web/Q73: có nút Web Search và cần người dùng đồng ý trong khả năng admin bật/tắt; không tự tìm web vì thiếu nguồn.
- F13: thiếu ngữ cảnh quyết định thì hỏi làm rõ, đủ ngữ cảnh thì trả lời. Dùng dữ liệu truy xuất được, không bắt kiểm kê hay báo tỷ lệ số tài liệu đã dùng/tổng số. Cách giải thích/ví dụ theo prompt, không thêm cơ chế UI riêng; vẫn phải tuân thủ nguồn/citation.
- F13: tin gửi thêm trong lúc đang sinh hiện xám/chờ, xử lý đến lượt trong cùng hội thoại. Mất mạng/reload không tự hủy hay gửi trùng yêu cầu; backend xử lý tiếp có giới hạn và lưu để tải lại kết quả. Provider lỗi giữa câu thì giữ phần dở, đánh dấu lỗi/chưa hoàn tất, cho thử lại; không nối tiếp bằng provider khác.
- F13: nhận định về tài liệu có citation hỗ trợ; nguồn mâu thuẫn thì nêu cả hai và nói rõ. Được tính từ số liệu nguồn và nêu cách tính nhưng có thể sai. Có thể chỉnh/tìm thêm trước khi trả; không hứa có hậu kiểm sửa mọi lỗi đã hiển thị. Chat cũ giữ nguyên; nguồn bị xóa hoặc citation không còn dùng được khi nguồn thay đổi thì citation xám và không hiện đoạn trích. Chưa chọn thuật toán kiểm chứng.
- F40: dashboard có cảnh báo và thông báo trong app cho admin khi có sự cố đáng chú ý, trước mắt chưa cần email/bot; ngưỡng/chống lặp còn mở. Retry job lỗi optional nếu triển khai được. Q44 đã chốt: evaluation AI chỉ phục vụ đội phát triển/testing, không đưa lên Admin sản phẩm; DOCX/mock còn mục cũ cần đồng bộ. Không thêm tự tắt chat/model hoặc cảnh báo điểm eval trên sản phẩm.
- F39: AI hỗ trợ quét, admin duyệt cuối mỗi lần muốn publish/cập nhật nội dung công khai kể cả AI không gắn cờ. Sửa trong workspace không tự cập nhật bản công khai. Báo cáo do admin xem xét, không tự ẩn chỉ vì có báo cáo. Chi tiết snapshot/diff để thiết kế tại mục 5.8 spec SCRUM-317; luồng nghiệp vụ chính Q39–Q41 đã chốt.
- F39/Q68, Q69: publish bản mới nhất, admin xem và duyệt đúng nội dung đó; không publish bản gửi cũ khi đã có bản sửa mới hơn hoặc tự công khai phần chưa duyệt. Từ chối thì ghi lý do, không thêm workflow riêng.
- F38: tạm khóa chỉ ảnh hưởng tài khoản bị khóa, giữ dữ liệu và admin mở lại được; workspace vẫn hoạt động cho thành viên khác theo quyền, không bắt chuyển chủ khi khóa tài khoản. Admin khóa/xóa phải có lý do và audit; người bị khóa thấy thông báo/lý do phù hợp. Q65 xác nhận xóa mềm là quy ước chung của hệ thống, không hỏi lại xóa vĩnh viễn hoặc tự thêm chuyển chủ/xóa dây chuyền workspace. Tích hợp phiên và quyền quản lý workspace theo auth/workspace; ma trận quyền theo Q29.
- F38: quota AI theo người dùng, cộng chung qua workspace; giới hạn thành viên workspace (seats) là giới hạn riêng, mức/gói chưa chốt. Theo Nguyên, nghiên cứu quota/tiền/token/API tách task sau; xem mục 9 của spec SCRUM-317. Chưa chốt kỳ reset hoặc hành vi hết quota (Q35 chưa trả lời).
- F37: admin chọn model dùng quota hệ thống; người dùng BYOK được chọn thêm model thuộc provider hỗ trợ. Chat basic: một danh sách model, khóa riêng quản lý ở Cài đặt. Có khóa riêng phù hợp thì dùng, không có thì hệ thống nếu model được cung cấp và còn quota. Mỗi request dùng một nguồn khóa; lỗi/hết quota khóa riêng thì báo, không tự đổi sang hệ thống. Chính sách job nền giữ theo HLD hiện tại.
- F37/Q64, Q67: được lưu nhiều khóa riêng cùng provider, có nút đặt khóa active trong Cài đặt; chat vẫn chỉ chọn model. Mỗi request dùng một khóa, khóa lỗi thì báo, không tự thử khóa khác. Không giới hạn một khóa được lưu/provider.
- F39/Q66: quét AI lỗi thì admin tự kiểm tra và quyết định publish; không chặn bắt buộc tới khi AI quét thành công, không coi lỗi là kết quả quét đạt.
- F36: quyền xóa nguồn tách khỏi Đọc/Ghi. Quyền thực hiện theo ma trận quyền thành viên của Tuấn và module nghiệp vụ, chưa tự ấn định vai trò được xóa nguồn. MCP kiểm thêm quyền ứng dụng đã được cấp. Ghi Wiki chỉ làm luồng B: MCP gửi yêu cầu/nguồn cho AI Wiki của KnowPathAI sinh/sửa rồi core lưu theo quy trình Wiki; luồng A nhận nội dung agent ngoài soạn để ghi trực tiếp chưa làm. Hải Đăng xác nhận contract và quy trình lưu/duyệt.
- F36: OAuth redirect, người dùng chọn một workspace mỗi kết nối và quyền đọc/ghi được cấp; tự refresh. Theo ủy quyền của Nguyên, cấu hình ban đầu: access 1 giờ, refresh idle 7 ngày và tuyệt đối 30 ngày từ lần cấp quyền, có rotation. Chủ token và OWNER/ADMIN workspace được thu hồi truy cập tương ứng; thu hồi chặn request mới và refresh. Chi tiết/schema và xác nhận phối hợp với Tuấn xem spec SCRUM-317 mục 5.6.
- F36/Q61, Q63: job lâu trả mã/trạng thái, có cách lấy tiến độ/kết quả sau. Tác vụ đã nhận hợp lệ được chạy và lưu đến xong dù kết nối MCP bị thu hồi trong lúc chạy; thu hồi chặn lời gọi mới/refresh. Lấy kết quả qua kết nối đã thu hồi cũng là lời gọi mới. Q62 đã chốt: trang Wiki đổi sau lúc AI đọc thì giữ bản mới, không lưu đè, báo xung đột/yêu cầu thử lại; lần thử lại đọc bản mới nhất. Chưa làm tự merge/tự retry; nghiên cứu và contract tại mục 5.10 spec.
- Sản phẩm hiện tại hướng notebook học tập cho mọi người, ưu tiên cách dùng linh hoạt. Triển khai nội bộ/doanh nghiệp và chính sách dữ liệu ra ngoài chuyên biệt để định hướng tương lai, xem ghi chú ở spec SCRUM-317 mục 5.5. Web là mở rộng optional do admin bật/tắt, người dùng/Agent không vượt giới hạn admin; chi tiết xét sau các tính năng gốc. Quyền nguồn, bảo vệ khóa và xác thực theo yêu cầu hiện hành.
- F16: chat tự điều phối một/nhiều lần tìm, hiển thị tiến độ hoạt động ngắn gọn. Người dùng được dừng; giữ phần nội dung đã hiển thị với nhãn "Đã dừng", không coi là câu trả lời hoàn tất. Không đủ bằng chứng thì nói rõ phần không tìm thấy trong nguồn đang chọn; không bịa phần thiếu hay kết luận thông tin không tồn tại. Không mặc định gợi ý/tìm web khi thiếu bằng chứng; tiêu chí gợi ý web còn mở, tìm web cần người dùng đồng ý.
- F16: đổi truy vấn, tách câu hỏi tìm song song hoặc xem danh sách tài liệu theo quyền; không tự mở đoạn lân cận/đọc cả trang, không đổi chunking retrieval. Tối đa 3 lượt tìm tổng (đầu + tối đa 2 bổ sung), đủ thì dừng. Giữ kết quả nhánh thành công, retry nhánh lỗi trong ngân sách còn lại; không coi timeout là không có thông tin. Trần query/tool call/thời gian thiết kế tiếp.
- F14: chat chung chọn workspace/folder/file, mở phiên từ nguồn có nhãn; không nhãn thì toàn workspace hiện tại theo quyền. Nhãn khớp bộ lọc thật, folder gồm folder con. Nguồn/model được gắn lúc gửi, đổi UI áp dụng tin mới. Hỏi folder dùng nguồn sẵn sàng và không tự báo từng file đang xử lý; chỉ giải thích khi hỏi rõ/chọn file chưa dùng được. Nguồn chọn duy nhất mất thì báo chọn lại, không tự mở rộng scope. Chat cũ giữ nguyên, quyền/trạng thái nguồn kiểm khi chạy.
- Nguyên phụ trách lịch sử/compact, hiểu và tách câu hỏi, quyết định tìm gì và tìm thêm khi nào, tổng hợp bằng chứng, sinh/kiểm câu trả lời và citation, stream/dừng. Minh phụ trách pipeline embedding, vector/BM25, RRF, rerank và lọc theo scope được cấp. Nguyên xác nhận ranh giới ngày 29/12/2026; retrieve contract và tham số phối hợp còn chờ Minh xác nhận, xem [spec SCRUM-317 mục 5.2](scrum-317-chat-mcp-gateway-admin.md#52-ranh-giới-chat-và-retrieval--nguyên-đã-chốt-giao-diện-chờ-minh-xác-nhận).

## 3. Quy tắc bất biến

- Core kiểm quyền/phạm vi hiện tại; qa/retrieval chỉ dùng scope tin cậy, không nhận quyền từ prompt hoặc tự mở rộng nguồn khi tìm không ra.
- Chat riêng tư của người tạo; MCP không có quyền đọc lịch sử chat web chỉ vì được cấp scope hỏi/tìm tài liệu. Người xử lý báo sai chỉ xem gói nội dung người dùng chủ động gửi theo Q72.
- Mỗi request dùng một nguồn khóa; lỗi BYOK không tự chuyển khóa hệ thống hoặc thử khóa cá nhân khác.
- Lịch sử không thay bằng chứng mới; nguồn xóa/citation không còn dùng được thì không hiện lại đoạn trích cũ.
- Công khai Wiki luôn do admin duyệt bản mới nhất; AI không tự quyết định publish, lỗi quét có thể chuyển admin kiểm thủ công.

## 4. Giao diện

Contract triển khai chưa chốt: qa–retrieval tại mục 5.2, MCP OAuth/token tại mục 5.6, Wiki công khai tại mục 5.8, Research/PDF tại mục 5.12 của [spec SCRUM-317](scrum-317-chat-mcp-gateway-admin.md). AI không đọc PostgreSQL hoặc gọi nghiệp vụ ngược core; X04 theo HLD.

## 5. Đề xuất và câu hỏi chưa chốt

Xem [spec SCRUM-317](scrum-317-chat-mcp-gateway-admin.md).

Đã đối chiếu tài liệu Tuấn/Hải Đăng mới merge vào `dev` tại mục 5.13 spec. Ma trận quyền đã có; không còn chờ bảng trống. Quyền chat/báo sai/ghi Wiki và contract MCP còn cần ánh xạ cụ thể, không suy từ quyền tạo slide/video. Quy trình proposal/xác nhận Wiki, kiểm quyền trước ghi và trạng thái publication cần tích hợp với các lựa chọn đã chốt của Nguyên.

## 6. Nhật ký thay đổi

- 29/12/2026 · SCRUM-317 · Chốt Q44 chỉ evaluation cho đội phát triển/testing, Q72 giữ báo sai với phạm vi nội dung gửi rõ ràng; kết thúc vòng hỏi nghiệp vụ.
- 29/12/2026 · SCRUM-317 · Vòng sâu F13: Nguyên chốt citation theo nhận định và trình bày nguồn mâu thuẫn; đối chiếu cơ chế citation WeKnora.
- 29/12/2026 · SCRUM-317 · Nguyên đồng ý retry job lỗi nếu làm được và cảnh báo sự cố cho admin; đối chiếu nguồn yêu cầu eval CI trong DOCX khi giải thích Q44.
- 29/12/2026 · SCRUM-317 · Nguyên chốt admin là bước duyệt cuối mọi bản công khai và xử lý báo cáo; tham khảo GitBook/Document360/MediaWiki để giảm số lần gửi duyệt khi sửa Wiki.
- 29/12/2026 · SCRUM-317 · Nguyên chốt tạm khóa có thể mở lại, giữ dữ liệu và lý do/audit/thông báo; làm rõ Q38 về chủ workspace khi xóa tài khoản.
- 29/12/2026 · SCRUM-317 · Nguyên chốt quota theo người dùng và tách nghiên cứu quota/tiền/token/API thành task sau; quản lý tài khoản tiếp tục trong phạm vi phân tích hiện tại.
- 29/12/2026 · SCRUM-317 · Nguyên chốt danh sách model và lỗi BYOK; đối chiếu các sản phẩm để làm rõ lựa chọn nguồn khóa trong chat.
- 29/12/2026 · SCRUM-317 · Nguyên chốt MCP ghi Wiki qua pipeline AI Wiki (B), chưa làm ghi nội dung agent ngoài soạn (A); quyền thao tác chờ ma trận thành viên của Tuấn.
- 29/12/2026 · SCRUM-317 · Nguyên chốt tách quyền xóa MCP; làm rõ phân công quyền giữa Tuấn, Minh và MCP, giữ câu hỏi luồng AI Wiki để phối hợp Hải Đăng.
- 29/12/2026 · SCRUM-317 · Nguyên chốt một workspace/kết nối và tự refresh; ủy quyền chọn thời hạn OAuth, ghi cấu hình và nguồn tham khảo trong spec.
- 29/12/2026 · SCRUM-317 · Nguyên chọn MCP OAuth với trang chọn workspace/quyền, token có hạn và xác nhận người thu hồi; gia hạn, thời hạn cụ thể và số workspace còn mở.
- 29/12/2026 · SCRUM-317 · Nguyên xác định phạm vi hiện tại là notebook học tập; chuyển cấu hình nội bộ và chính sách chuyên biệt sang định hướng tương lai.
- 29/12/2026 · SCRUM-317 · Nguyên chốt web optional do admin kiểm soát; bổ sung bản nháp kiểm soát dữ liệu ra ngoài và câu hỏi về cấp chính sách/cấu hình nội bộ.
- 29/12/2026 · SCRUM-317 · Nguyên chọn chiến lược tìm bổ sung; thiếu bằng chứng thì báo rõ, không mặc định gợi ý web. Ngân sách lượt và tiêu chí gợi ý web còn mở.
- 29/12/2026 · SCRUM-317 · Nguyên chốt tiến độ Agent ngắn gọn và giữ phần đã hiển thị khi dừng; Q17 chờ phản hồi sau tham khảo WeKnora.
- 29/12/2026 · SCRUM-317 · Nguyên chốt phạm vi chat qua nhãn folder/file, mặc định toàn workspace khi không có nhãn, mở phiên từ folder/file, đổi nhãn trong cùng phiên và lấy cả folder con.
- 29/12/2026 · SCRUM-317 · Ghi ranh giới qa/Agent và retrieval theo xác nhận của Nguyên; giao diện phối hợp còn mở.
