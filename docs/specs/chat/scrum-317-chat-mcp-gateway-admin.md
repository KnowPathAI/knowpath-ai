# SCRUM-317: Phân tích Chat, Agent, MCP, LLM Gateway và Admin

| Thông tin | Nội dung |
|---|---|
| Task | https://bro73.atlassian.net/browse/SCRUM-317 |
| Module | chat (chạm thêm mcp, llm-gateway, admin) |
| Người làm | Nguyên |
| Trạng thái | Đang làm |

## 1. Mục tiêu

Phân tích nghiệp vụ, dữ liệu, quyền và phụ thuộc của hỏi đáp, MCP, LLM Gateway và Admin, viết vào phần A của [02-nguyen.md](../../research/sprint-1/02-nguyen.md).

Nguyên xác nhận Q74: các yêu cầu sản phẩm trong spec này là nền cho cả kỳ dự án, không chỉ một bản đầu/sprint hiện tại. Research mode và web search thuộc phạm vi sản phẩm cần phân tích trong kỳ; không tự đẩy sang sau kỳ dự án. Phạm vi bàn giao của SCRUM-317 vẫn là phân tích/tài liệu, tách với thời điểm triển khai code.

## 2. Tham chiếu

- [Tài liệu module chat](README.md), [phân tích tài khoản/quyền của Tuấn](../../research/sprint-1/05-tuan.md), [phân tích Wiki của Hải Đăng](../../research/sprint-1/03-hai-dang.md)
- [HLD](../../hld.md), [thiết kế database](../../db/design.md), [luồng mock UI](../../ui/qa-admin.md), [mẫu nghiên cứu](../../research/sprint-1/00-mau.md)
- Tài liệu phân công module (`KnowPathAI_PhanCong_Module.docx`, ngoài repo): F13, F14, F16, F17, F36, F37, F38, F39, F40, X04; đề cương `SP27_TamTTT_KnowPathAI.docx`. Tài liệu phân công chỉ để chia module, mỗi yêu cầu lấy từ đó phải được người làm chốt lại
- Comment trên SCRUM-317 ngày 27/12 và 28/12 (câu hỏi của Tuấn cho SCRUM-323)

## 3. Phạm vi

Làm:

- Phần A và minh chứng A trong `02-nguyen.md`.
- Tính năng theo đề tài: F13 Cited Q&A, F14 Scoped Questions, F16 Agent Mode, F36 MCP Server, F37 Provider và BYOK, F38 User và Quota, F39 Kiểm duyệt, F40 Monitoring, X04 xác thực giữa hai service.
- F15 (Minh) và F17 (Hải Đăng) không thuộc Nguyên.

Không làm:

- Phần B (SCRUM-318), code, prototype.

## 4. Yêu cầu đã chốt

- Chat dùng để hỏi đáp về tài liệu đã tải lên (ôn bài, tra cứu tài liệu).
- Chat mặc định chỉ trả lời từ tài liệu. Khi không đủ bằng chứng sau tìm kiếm thì nói rõ không tìm thấy thông tin/phần thông tin đó trong các nguồn đang chọn, không suy thành thông tin không tồn tại và không bịa phần thiếu. Không mặc định gợi ý hay tìm web mỗi lần thiếu bằng chứng; Web Search dùng khi admin cho phép và người dùng chủ động đồng ý qua cơ chế đã chốt Q73.
- Wiki là một tính năng riêng, không phải nguồn trả lời của chat.
- Hỏi bằng ngôn ngữ nào thì trả lời bằng ngôn ngữ đó, dù tài liệu viết bằng ngôn ngữ khác.
- Chat phục vụ người học trong workspace của mình hoặc của nhóm. PLATFORM_ADMIN đọc được hội thoại của chính mình, không đọc hội thoại người khác.
- F13/Q72: giữ nút báo câu trả lời/citation sai. Khi chủ động gửi báo cáo, người dùng gửi riêng câu hỏi, câu trả lời/citation được báo và lý do cho người xử lý; giao diện nói rõ phạm vi dữ liệu được gửi. Người xử lý chỉ xem gói báo cáo này, không được mở toàn bộ cuộc chat riêng tư. Vai trò xử lý cụ thể đối chiếu ma trận quyền theo Q29; việc nhận báo cáo không cấp quyền đọc lịch sử chat.
- Admin phân tích đủ, không giới hạn ở provider, quota và audit.
- Agent Mode phải có requirement đầy đủ. Không có công tắc riêng: chat tự quyết định tìm một hay nhiều lần, hiện các bước, bấm dừng được.
- F16/Q15: tiến độ hiển thị ngắn gọn các hoạt động như tìm tài liệu, đọc nguồn, tìm thêm bằng chứng và tổng hợp. F16/Q16: khi người dùng bấm dừng, giữ phần đã hiển thị và đánh dấu "Đã dừng"; không coi đó là câu trả lời hoàn tất.
- F16 — tìm bổ sung khi thiếu bằng chứng: được đổi/viết lại truy vấn, tách câu hỏi thành các truy vấn tìm song song và xem danh sách tài liệu trong phạm vi cho phép. Nguyên không chọn cách Agent tự mở các đoạn lân cận hoặc đọc cả trang. Quyết định này áp dụng hành động tìm/đọc bổ sung của Agent; không tự thay đổi thiết kế chunking của Minh.
- F16/Q59: tối đa 3 lượt tìm tổng cộng mỗi câu hỏi (lượt đầu + tối đa 2 lượt bổ sung), đủ bằng chứng thì dừng sớm; một lượt có thể gồm các truy vấn con chạy song song. Q60: giữ kết quả nhánh thành công khi một nhánh lỗi, có thể thử nhánh lỗi trong ngân sách còn lại; thiếu thì trả phần có bằng chứng và nói rõ phần chưa tìm được, không coi timeout là bằng chứng tài liệu không có thông tin.
- Q74–Q77: có Research mode (mở rộng so với DOCX gốc) trong phạm vi cả kỳ dự án. Được nghiên cứu chỉ bằng web khi chưa có tài liệu tải lên nếu admin cho phép và người dùng đồng ý; không bật web thì chỉ dùng nguồn workspace được chọn/theo quyền. Research tối đa 50 lượt tìm tổng, đủ bằng chứng thì dừng sớm; hết lượt thì tổng hợp phần có bằng chứng và nêu phần còn thiếu. Báo cáo có đề mục/citation hiện ngay trong chat và tải được PDF; Nguyên xác nhận rõ cả xem trong chat và tải PDF. Không tự tạo/sửa Wiki. Mốc 50 là điều chỉnh mới nhất của Nguyên, không phải kết quả benchmark; chat thường vẫn tối đa 3 lượt.
- Người dùng đồng ý tìm web thì tìm thật, ghi rõ phần nào lấy từ web (mở rộng ngoài đề tài).
- Web là tính năng mở rộng optional do admin chủ động bật/tắt; admin tắt thì người dùng và Agent không tự vượt giới hạn. Sản phẩm hiện tại hướng notebook học tập cho mọi người theo đối tượng đã đăng ký, ưu tiên cách dùng linh hoạt. Cấu hình triển khai nội bộ/doanh nghiệp và chính sách dữ liệu ra ngoài chuyên biệt là định hướng tương lai, không phải yêu cầu hoàn thành SCRUM-317. Phân quyền nguồn, bảo vệ khóa và xác thực vẫn theo yêu cầu hiện hành của hệ thống.
- Cuộc chat của ai người đó xem.
- Đối tượng giữ theo đề tài (sinh viên, người tự học, nhà nghiên cứu). Công ty và file Excel là mở rộng sau; Excel hỏi Minh trước.
- Đi sâu từng tính năng của đề tài trước, mở rộng sau.
- Trích dẫn: bấm số thì hiện đoạn được trích, bấm tiếp mới mở tài liệu đúng trang hoặc đúng đoạn video.
- F13/Q45: mỗi nhận định thực tế về tài liệu phải có bằng chứng/citation tương ứng; có thể dùng chung citation khi cùng đoạn nguồn thực sự hỗ trợ các nhận định đó, không bắt citation cho câu chào/chuyển ý. F13/Q46: khi các nguồn mâu thuẫn thì trình bày cả hai và nói rõ mâu thuẫn, trích đúng nguồn từng bên, không tự chọn một bên.
- F13/Q47: được tính toán từ số liệu có trong nguồn, trích nguồn đầu vào và thể hiện cách tính để người dùng kiểm tra; Nguyên nhấn mạnh AI vẫn có thể tính sai. Không trình bày kết quả tự tính như câu có sẵn trong tài liệu, không coi citation cho đầu vào là chứng minh phép tính đúng. Không tự mở rộng quyết định này thành mọi suy luận ngoài nguồn hoặc cam kết chính xác tuyệt đối.
- F13/Q48: khi còn chuẩn bị câu trả lời mà thấy thiếu bằng chứng thì có thể tìm bổ sung/chỉnh trước khi trả. Không tự giả định có hậu kiểm ngữ nghĩa sửa được mọi lỗi sau khi nội dung đã hiển thị; chưa có yêu cầu tự sửa lại phần đã gửi hoặc số lần sửa cố định. Lỗi đã xuất ra vẫn có thể tồn tại, không cam kết loại bỏ hoàn toàn.
- F13/Q49: nội dung chat cũ giữ nguyên. Nguồn bị xóa hoặc citation không còn dùng được do nguồn cập nhật/thay thế thì citation hiển thị xám, không hiện đoạn trích. Không đổi lời đáp cũ theo tài liệu mới và không hiển thị lại đoạn trích của nguồn đã xóa.
- F13/Q50: gửi câu hỏi mới trong cùng chat khi AI đang trả lời thì tin nhắn hiện xám/đang chờ và đợi đến lượt xử lý; không bắt dừng câu trước mới gửi được. Xử lý tuần tự trong cùng hội thoại, không tự tạo hai nhánh trả lời song song.
- F13/Q51: mất mạng/reload không tự dừng yêu cầu đang xử lý; backend tiếp tục có giới hạn và lưu kết quả, khi quay lại tải trạng thái/kết quả của cùng yêu cầu, không tự gửi lại câu hỏi. Q52: lỗi giữa chừng vẫn giữ phần trả lời dở, đánh dấu lỗi/chưa hoàn tất và cho thử lại; không coi là đáp án hoàn chỉnh hoặc đổi provider để nối tiếp phần dở.
- F13/Q53: câu hỏi mơ hồ mà lịch sử không đủ để xác định ý thì hỏi lại ngắn gọn; đủ ngữ cảnh thì trả lời luôn. Q54: trả lời dựa trên dữ liệu truy xuất được, không thêm bước bắt buộc kiểm kê tổng tài liệu/đếm đã dùng bao nhiêu trên tổng số trước khi trả lời, không mặc định model có số tổng. Q55: cách giải thích/tạo ví dụ điều khiển bằng prompt, không thêm cơ chế hoặc màn hình riêng cho từng trường hợp; các ràng buộc nguồn/citation đã chốt vẫn giữ.
- Lịch sử chat: xem lại, đổi tên, xóa; tên tự đặt theo câu hỏi đầu tiên.
- F14: dùng màn hình chat chung, cho chọn phạm vi workspace, folder hoặc một/nhiều tài liệu. Có lối mở phiên AI mới từ folder/file; phiên được gắn nhãn chỉ rõ folder/file đang dùng. Không có nhãn giới hạn nguồn thì mặc định tìm trong toàn workspace hiện tại, trong quyền được cấp. Nhãn phải tương ứng với phạm vi tìm kiếm thực tế, không chỉ là thông tin cho model tự suy đoán.
- F14/Q12: cho thêm, đổi hoặc bỏ nhãn nguồn trong cùng phiên; giữ lịch sử cũ, các câu trả lời tiếp theo dùng phạm vi mới. F14/Q14: chọn folder bao gồm cả tài liệu trong các folder con.
- F14/Q56: hỏi theo folder/tập nguồn thì cứ dùng nguồn đã sẵn sàng; không chủ động thông báo hay liệt kê file chưa sẵn sàng. Chỉ giải thích tình trạng khi người dùng hỏi rõ file đó hoặc chọn đúng file đó mà chưa dùng được. Q57: nguồn chọn duy nhất bị xóa/không khả dụng thì báo và yêu cầu chọn lại, không tự mở rộng toàn workspace. Q58: cấu hình nguồn/model gắn với lúc gửi tin; đổi trên UI chỉ có hiệu lực khi gửi tin mới, không đổi câu đã gửi/đang chờ. Quyền và trạng thái nguồn vẫn kiểm khi thực thi.
- Mọi quyết định phải bám đề tài đã đăng ký (`SP27_TamTTT_KnowPathAI.docx`); phần thêm ngoài đề tài phải ghi rõ là mở rộng.
- MCP làm đầy đủ, có cả tải lên và xóa nguồn.
- F36/Q22, Q25: kết nối MCP qua luồng OAuth có chuyển hướng sang trang KnowPathAI để đăng nhập/cấp quyền, chọn đúng một workspace được phép và tick quyền đọc/ghi, rồi quay lại ứng dụng ngoài. Muốn thêm workspace thì cấp quyền kết nối thêm. Trạng thái checkbox ban đầu còn mở; chỉ được cấp trong quyền hiện có của người dùng.
- F36/Q23, Q26: OAuth token có hạn và ứng dụng tự gia hạn bằng refresh token. Nguyên giao agent chọn thời hạn: access token 1 giờ; refresh hết hạn sau 7 ngày không sử dụng để gia hạn hoặc sau 30 ngày kể từ lần cấp quyền ban đầu, tùy mốc đến trước. Mỗi lần refresh đổi refresh token, không kéo dài mốc 30 ngày; hết hạn hoặc bị thu hồi thì phải kết nối lại. Đây là cấu hình ban đầu do agent chọn theo ủy quyền, không phải con số bắt buộc trong chuẩn OAuth. Thời hạn token thủ công được chốt riêng, không mặc định dùng vòng đời OAuth cho nó.
- F36/Q70, Q78: hỗ trợ thêm token MCP thủ công để người dùng tạo rồi dán vào ứng dụng ngoài, bên cạnh OAuth; cho người tạo chọn hạn sử dụng. Token vẫn gắn workspace, quyền được cấp và có thể thu hồi; không tự refresh như OAuth. Nguyên xác nhận việc chọn hạn, chưa xác nhận riêng mặc định 90 ngày hoặc lựa chọn không hết hạn; không tự coi hai chi tiết đề xuất đó là chính sách đã duyệt.
- F36/Q71: hỏi qua MCP không tạo cuộc chat tương ứng trên UI KnowPathAI; hội thoại của ứng dụng ngoài không nhập chung lịch sử chat web. Không suy thành bỏ audit/usage của lời gọi MCP.
- Web/Q73: có nút Web Search và cần người dùng đồng ý dùng web; vẫn trong giới hạn admin cho phép. Không tự tìm web chỉ vì thiếu bằng chứng. Không thêm yêu cầu xin xác nhận lại từng lượt tìm trong cùng yêu cầu đã được đồng ý; cách thể hiện nút theo thiết kế UI.
- F36/Q24: chủ token được thu hồi quyền truy cập của mình; OWNER/ADMIN workspace được thu hồi token/kết nối truy cập workspace đó. Nguyên đã xác nhận; cần Tuấn xác nhận tích hợp quyền. Không suy thành quyền xem hội thoại của thành viên hoặc thu hồi truy cập sang workspace khác.
- F36/Q61: tác vụ lâu trả mã và trạng thái sau khi được tiếp nhận, có cách lấy tiến độ/kết quả sau; không báo hoàn tất khi mới nhận. Tận dụng luồng job hiện có; contract MCP và cơ chế polling/thông báo chưa chốt.
- F36/Q62: AI đọc một phiên bản Wiki nhưng trang đã được sửa trước lúc AI lưu thì giữ bản mới, không lưu đè nội dung AI sinh từ bản cũ; báo trang đã thay đổi và yêu cầu thử lại. Lần thử lại đọc nội dung mới nhất trước khi sinh. Nguyên đã đồng ý sau ví dụ lịch ôn thi/ngày thi; chưa làm tự gộp hoặc tự chạy lại khi xung đột.
- F36/Q63: theo điều chỉnh mới nhất của Nguyên, tác vụ đã được tiếp nhận hợp lệ tiếp tục chạy đến xong, kể cả lưu kết quả khi kết nối MCP bị thu hồi trong lúc chạy. Thu hồi chặn các lời gọi mới và refresh; không thêm bước kiểm lại trạng thái kết nối trước khi lưu để hủy tác vụ đã nhận. Không tự mở rộng quyết định này sang trường hợp mất quyền thành viên hoặc nguồn. OAuth có cơ chế thu hồi như phân tích mục 5.6; quyết định tiếp tục tác vụ không bỏ chức năng thu hồi.
- F36/Q27: trên màn cấp quyền tách quyền Xóa khỏi Đọc/Ghi; có quyền ghi không tự suy ra được xóa nguồn. F36/Q29: quyền thực hiện theo ma trận thành viên của Tuấn và module nghiệp vụ. Tài liệu Tuấn đã có trên `dev`: M1 xác nhận OWNER/ADMIN/EDITOR được tải lên/sửa nguồn, chỉ OWNER/ADMIN được ẩn/lưu trữ nguồn. Không tự đồng nhất mọi thao tác Xóa với lưu trữ nếu contract source khác; đối chiếu Minh khi ánh xạ tool. MCP kiểm thêm scope ứng dụng, không cấp vượt quyền thành viên; quyền chat/ghi Wiki/báo sai chưa được ma trận này mô tả đủ.
- F36/Q28: hiện tại chỉ làm luồng B — ứng dụng/agent ngoài gửi yêu cầu và nguồn qua MCP, AI Wiki của KnowPathAI (phần Hải Đăng) sinh/sửa nội dung, core lưu theo quy trình Wiki và revision. Luồng A nhận nội dung do agent ngoài tự soạn để ghi trực tiếp chưa làm. Contract công cụ và quy trình duyệt/lưu dùng cùng module Wiki, chờ Hải Đăng xác nhận; lựa chọn B không tự chốt bỏ hoặc thêm bước duyệt.
- F37/Q30: admin chọn danh sách model dùng quota hệ thống; người dùng có BYOK được chọn thêm model thuộc các provider KnowPathAI hỗ trợ. Q32: khóa riêng lỗi/hết quota thì báo lỗi, không tự chuyển sang khóa/quota hệ thống. Người dùng được chủ động chọn model khác trong chat. Mỗi lần gọi chỉ sử dụng một nguồn thông tin xác thực; không đồng thời dùng hai khóa cho một request.
- F37/Q31: giao diện basic có một danh sách chọn model trong chat, nhập/quản lý API key riêng ở Cài đặt. Có khóa riêng phù hợp provider/model đang chọn thì dùng khóa riêng; không có thì dùng khóa hệ thống nếu model được hệ thống cung cấp và còn quota. Không có nguồn khóa khả dụng thì báo cần thêm khóa/chọn model khác. Khóa riêng lỗi thì báo theo Q32. Không chia model thành hai mục hoặc thêm công tắc nguồn khóa trong chat. Quy tắc này áp dụng chat đồng bộ; job nền giữ chính sách HLD hiện tại đến khi có quyết định khác.
- F37/Q64, Q67: người dùng được lưu nhiều khóa riêng cùng nhà cung cấp; dùng nút đặt khóa active trong Cài đặt để chọn khóa đang dùng cho provider. Chat vẫn chỉ chọn model, mỗi request dùng một khóa. BYOK lỗi thì báo theo Q32; không tự chuyển sang khóa hệ thống hoặc tự thử các khóa khác. Không áp dụng đề xuất giới hạn một khóa/provider.
- F38/Q33: quota AI tính theo người dùng, cộng chung việc sử dụng qua các workspace. Giới hạn số thành viên trong workspace (seats) là loại giới hạn riêng; Nguyên nêu hướng tương tự gói team, chưa chốt mức seats hoặc phải triển khai gói trả phí. Q34: tách phần quota, tiền, token và API thành một task nghiên cứu riêng làm sau, chưa có mã Jira. Không chốt kỳ reset hay giá/hạn mức trong vòng phỏng vấn hiện tại.
- F38/Q36: khóa chỉ tạm ngừng sử dụng của tài khoản bị khóa, giữ dữ liệu và cho admin mở lại. Workspace do người đó sở hữu vẫn hoạt động, thành viên khác tiếp tục dùng theo quyền; không khóa workspace hoặc bắt chuyển chủ chỉ vì khóa tài khoản. Cơ chế hiệu lực với phiên/token của người bị khóa phối hợp auth của Tuấn theo chính sách đã có. F38/Q37: admin khóa/xóa tài khoản phải nhập lý do; ghi audit người thực hiện và thời điểm; tài khoản bị khóa được thấy thông báo/lý do phù hợp. Kênh thông báo cụ thể chưa chọn.
- F38/Q65: Nguyên xác nhận xóa mềm là quy ước chung của hệ thống, gồm xóa tài khoản; không tiếp tục hỏi chọn xóa mềm hay xóa vĩnh viễn. Giữ dữ liệu chung theo luồng xóa mềm, không tự thêm xóa dây chuyền workspace, chuyển chủ hoặc bước phê duyệt mới. Cách hiển thị danh tính đã xóa/khôi phục và quyền quản lý workspace tích hợp theo module auth/workspace, chưa tự coi nhãn "Người dùng đã xóa" là đã được duyệt.
- F39/Q39: mọi nội dung/bản cập nhật được đưa ra công khai đều cần admin quyết định cuối, kể cả AI không gắn cờ. AI hỗ trợ quét và nêu dấu hiệu, không tự cấp quyền công khai. Đây là lựa chọn của Nguyên mở rộng bước duyệt thủ công so với mô tả đề tài chỉ nêu bản bị gắn cờ chờ admin.
- F39/Q66: AI quét lỗi thì chuyển cho admin tự kiểm tra và quyết định; không bắt đợi quét AI thành công mới cho publish. Không hiển thị lỗi quét thành kết quả đã kiểm an toàn; quyền quyết định công khai cuối cùng vẫn thuộc admin.
- F39/Q41: có chức năng báo cáo Wiki công khai theo đề tài; báo cáo do admin xem xét và quyết định xử lý, không tự ẩn link chỉ vì có báo cáo.
- F39/Q40: khi chủ Wiki muốn xuất bản hoặc cập nhật nội dung công khai thì gửi qua admin duyệt cuối; các lần sửa trong workspace không tự trở thành bản công khai. Đã chốt luồng nghiệp vụ, chi tiết snapshot/giao diện ở mục 5.8 để thiết kế tiếp, không hỏi lại bước admin duyệt cuối.
- F39/Q68: khi publish bản mới phải dùng bản Wiki mới nhất, không duyệt/publish một bản gửi cũ trong khi đã có bản sửa mới hơn. Admin kiểm tra và duyệt nội dung mới nhất trước khi công khai; không suy thành tự công khai bản mới mà admin chưa xem. Không thêm thao tác chọn revision cũ để publish vào luồng basic.
- F39/Q69: admin từ chối công khai thì ghi lý do; giữ luồng đơn giản, không tự thêm cấp duyệt, phân công sửa hoặc quy trình phản hồi riêng.
- F40/Q42: nút chạy lại job lỗi là mở rộng được Nguyên đồng ý nếu triển khai được, không biến thành tiêu chí bắt buộc thay cho yêu cầu xem trạng thái. Q43: dashboard có cảnh báo và thông báo trong ứng dụng cho admin khi có sự cố đáng chú ý; trước mắt chưa cần email/bot. Ngưỡng và chống thông báo lặp để thiết kế sau.
- F40/Q44: Nguyên đã chốt sửa yêu cầu: kết quả evaluation AI từ CI chỉ phục vụ đội phát triển/testing, không hiển thị trên Admin của sản phẩm. Việc đo chất lượng/evaluation vẫn thực hiện trong nghiên cứu/testing; không tự thêm cảnh báo điểm hoặc tự tắt chat/model trên sản phẩm. DOCX gốc/mock còn mô tả eval trên Admin là chỗ cần đồng bộ, không phải quyết định còn chờ của Nguyên.
- TTS đi trong LLM Gateway.
- Provider lỗi: tự chuyển sang dự phòng khi chưa trả nội dung nào; đã stream một phần thì báo lỗi và cho hỏi lại.
- Lỗi AI tạm thời thì thử lại có giới hạn; lỗi cấu hình thì dừng job ngay.
- Thu hồi phiên đăng nhập: access token đã cấp còn dùng được tối đa 15 phút.
- Ranh giới Nguyên chốt ngày 29/12: Minh phụ trách parse/chunk, embedding, lập chỉ mục, vector/BM25, RRF, rerank và thực thi lọc scope; Nguyên phụ trách lịch sử/compact, hiểu và tách câu hỏi, điều phối các lần tìm kiếm, tổng hợp bằng chứng, sinh/kiểm câu trả lời và citation, stream/dừng. Đây là xác nhận của Nguyên; giao diện phối hợp vẫn chờ Minh xác nhận ở mục 5.2.

## 5. Quyết định kỹ thuật

### 5.1. Bản nháp quản lý ngữ cảnh và truy xuất (29/12/2026)

Nguyên đồng ý ghi nháp hướng dưới đây để tiếp tục phân tích; chưa chốt thông số triển khai và chưa có xác nhận giao diện từ Minh. Thay đề xuất cũ giữ cố định 10 lượt bằng ngân sách token.

- Lịch sử đưa vào model trong một cuộc chat có ngân sách dự kiến 8.000–10.000 token, gồm bản tóm tắt và các tin nhắn gần nhất. Đây không phải toàn bộ context window: cần dành riêng chỗ cho system prompt, câu hỏi, bằng chứng mới và đầu ra.
- Khi chạm ngưỡng, giữ nguyên khoảng 70% lịch sử gần nhất, nén khoảng 30% phần cũ bằng model chi phí thấp hơn. Tỷ lệ tính theo token đầu vào trước khi nén, không phải yêu cầu bản tóm tắt chiếm 30% ngân sách. Cắt tại ranh giới tin nhắn hoàn chỉnh; bản tóm tắt phải ngắn hơn phần bị thay thế. Lần sau cập nhật bản tóm tắt cũ cùng phần vừa bị đẩy ra; không compact mỗi lượt nếu chưa chạm ngưỡng. Giới hạn bản tóm tắt và ngưỡng cụ thể còn cần thử nghiệm.
- Chỉ mang tiếp tin nhắn và bản tóm tắt hội thoại, không tự mang tiếp toàn bộ passage/tool output từ lượt cũ. Lịch sử dùng để hiểu câu hỏi, không thay thế bằng chứng cho câu trả lời mới. Mỗi lượt hỏi kiến thức tài liệu kiểm quyền và truy xuất lại; lịch sử, citation và đoạn trích để xem lại vẫn lưu theo mục 4.
- Dùng lịch sử để viết lại câu hỏi nối tiếp thành câu đủ nghĩa trước khi truy xuất; embedding câu hỏi đã làm rõ, không embedding cả lịch sử thành một truy vấn. Không nhớ qua cuộc chat khác; Learner Memory thuộc module của Khoa.
- Core kiểm quyền và xác định phạm vi được phép trước khi gọi ai. Cả nhánh vector và BM25 phải lọc theo phạm vi được core cấp; không chỉ kiểm quyền sau khi tìm kiếm. Chat không tự mở rộng ra ngoài phạm vi đó.
- Cấu hình truy xuất đề xuất để trao đổi với Minh: vector top 40 và BM25 top 40, hợp nhất theo mã đoạn bằng RRF với `score(d) = Σ 1/(60 + rank_i(d))`, hạng bắt đầu từ 1, vắng ở danh sách nào thì đóng góp 0 ở danh sách đó. Đây là xếp hạng liên quan, không phải thứ tự mới nhất theo thời gian. Sau RRF còn cross-encoder rerank theo đề tài, rồi chọn bằng chứng vừa ngân sách; không đưa mặc định toàn bộ tối đa 80 đoạn vào prompt. Các con số chưa được kiểm chứng chất lượng hay độ trễ.
- Luồng dự kiến: kiểm quyền → nạp lịch sử/tóm tắt → làm rõ câu hỏi → hybrid retrieval có bộ lọc → RRF → rerank → chọn bằng chứng → sinh và kiểm tra câu trả lời/citation. Agent có thể lặp lại bước tìm/đọc trong phạm vi được phép trước khi trả lời; giới hạn số bước vẫn mở.

Tham khảo cho bản nháp: [conversational retrieval](https://reference.langchain.com/python/langchain-classic/chains/conversational_retrieval/base/ConversationalRetrievalChain), [lọc vector search trong OpenSearch](https://docs.opensearch.org/latest/vector-search/filter-search-knn/index/), [RRF](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion), [tóm tắt theo ngân sách token](https://docs.langchain.com/oss/python/langchain/middleware/built-in). Các nguồn giải thích cơ chế, không chứng minh thông số 40 hoặc tỷ lệ 70/30 phù hợp với dữ liệu dự án.

### 5.2. Ranh giới chat và retrieval — Nguyên đã chốt, giao diện chờ Minh xác nhận

Theo [phân công module](../../rules/module-owners.md), Minh sở hữu ingestion/retrieval; Nguyên sở hữu qa/Agent và LLM Gateway. Tài liệu phân công ngoài repo, mục K1.2, giao Minh hybrid retrieval + RRF + cross-encoder rerank, đầu ra là đoạn đã xếp hạng, score và locator; mục K2.1 giao Nguyên grounded generation và citation verifier. Tài liệu này dùng để đối chiếu người làm, không tự chốt thêm tiêu chí nghiệp vụ từ tài liệu phân công.

Nguyên xác nhận bảng ranh giới dưới đây ngày 29/12/2026. Chưa ghi nhận xác nhận của Minh; các lựa chọn giao diện và thông số không tự trở thành quyết định đã thống nhất giữa hai bên.

| Phần | Trách nhiệm |
|---|---|
| Minh — ingestion/retrieval | Parse, chunk, embedding và lập chỉ mục tài liệu; embedding truy vấn bằng model tương thích chỉ mục; thực thi vector/BM25, lọc scope, RRF, rerank; trả passage, mã nguồn/đoạn, điểm và vị trí gốc |
| Nguyên — qa/Agent | Quản lý context/compact, hiểu câu hỏi nối tiếp, tách câu hỏi phức tạp, quyết định tìm gì và tìm lại khi nào, hợp nhất bằng chứng từ nhiều lần tìm, chọn nội dung đưa vào prompt, sinh câu trả lời và kiểm tra citation, tiến độ và dừng |
| Nguyên — LLM Gateway | Cung cấp lớp gọi model dùng chung cho chat/embed/rerank; việc có hàm `embed` không chuyển quyền sở hữu ingestion/retrieval sang qa. Retrieval gọi Gateway cho model theo giao diện được thống nhất |
| Core và các module nghiệp vụ | Xác định quyền/phạm vi, cấp ngữ cảnh cho ai và lưu hội thoại; ai không tự đọc PostgreSQL hay gọi ngược API nghiệp vụ core |

Hai module qa và retrieval cùng nằm trong `services/ai`, không mặc định phải gọi HTTP giữa hai module. Giao diện nội bộ chưa chốt. Đề xuất retrieval nhận truy vấn văn bản cùng phạm vi tin cậy và trả bằng chứng, không trả sẵn câu trả lời cuối. Qa được gọi nhiều lần với truy vấn khác nhau; tham số tìm kiếm chỉ nằm trong giới hạn phía server và không được mở rộng quyền.

Trong checkout ngày 29/12, `qa` và `retrieval` mới có `__init__.py`; chưa có pipeline hoặc retrieve contract để xác nhận hành vi thực tế. Gateway có `chat`, `embed`, `rerank`, nhưng `LiteLLMProvider.rerank` hiện dùng cosine trên embedding, chưa phải cross-encoder; cần xác nhận nơi tích hợp cross-encoder với Minh và phần Gateway trước khi triển khai. Không sửa code trong SCRUM-317.

### 5.3. Tham khảo WeKnora cho Q17

Kết quả đọc source local theo yêu cầu của Nguyên ngày 29/12/2026 (chưa chạy thử model); hành vi KnowPathAI sau phản hồi đã ghi ở mục 4:

- `reference/WeKnora/config/prompt_templates/agent_system_prompt.yaml`, template `progressive_rag_agent`: truy vấn không hiệu quả thì viết lại hoặc đổi cách tìm; passage chưa đủ thì đọc thêm các đoạn lân cận hoặc nội dung tài liệu.
- `reference/WeKnora/internal/agent/finalize.go`, `streamFinalAnswerToEventBus`: thông báo tổng hợp cuối yêu cầu dựa trên bằng chứng thực thu được, phân biệt phần hoàn thành/còn lại và giải thích bằng chứng còn thiếu. Đây là chỉ dẫn cho model, không chứng minh có bộ kiểm tự động nhận biết đủ 2/3 phần câu hỏi.
- `reference/WeKnora/config/prompt_templates/system_prompt.yaml`, template `default_kb`: không bịa dữ kiện nguồn còn thiếu; nói rõ thiếu gì và đề xuất bước tiếp; không suy từ tìm không ra thành thông tin không tồn tại.
- Khi không có kết quả, pipeline Q&A gọi fallback (`session_knowledge_qa.go`, nhánh `ErrSearchNothing`). Cấu hình kèm repo dùng `fallback_strategy: model`; template `default_fallback_prompt` cho dùng kiến thức chung nếu danh mục tài liệu trống/không liên quan, phải nói rõ không lấy từ KB. Agent còn được hướng dẫn dùng web khi thiếu bằng chứng nếu có công cụ (`internal/agent/grounding_prompt.go`). Đây khác hướng KnowPathAI đã chốt chỉ trả lời từ tài liệu và xin đồng ý trước khi tìm web; không tự sao chép hành vi fallback này.

Các đường dẫn `reference/WeKnora` ở trên nằm ngoài repo knowpath-ai, dưới workspace Capstone. Chỉ là minh chứng tham khảo; không tự áp dụng toàn bộ cách xử lý của WeKnora cho KnowPathAI.

### 5.4. Giới hạn tìm bổ sung

Nguyên đã chốt Q59: tối đa 3 lượt tìm tổng cộng cho mỗi câu hỏi (lượt đầu + tối đa 2 lượt bổ sung), dừng sớm khi đủ bằng chứng. Một lượt có thể chứa các truy vấn con chạy song song; vẫn cần thiết kế trần truy vấn/tool call và thời gian để không có số lượt hữu hạn nhưng số lời gọi không giới hạn. Retry nhánh lỗi theo Q60 phải nằm trong ngân sách còn lại, không tạo vòng bổ sung vô hạn.

Giới hạn trên dành cho chat/Agent thông thường. Research mode có ngân sách riêng tối đa 50 lượt tìm tổng theo điều chỉnh mới nhất của Nguyên sau Q76; đủ thì dừng sớm, hết lượt thì tổng hợp bằng chứng đã có và nêu phần thiếu. Đây là số lượt tìm, không phải tổng số lời gọi model/công cụ hoặc ngưỡng chất lượng đã kiểm chứng. Không đổi chat thường thành 50 lượt hoặc tự cho phép các hành động đọc lân cận/cả trang đã bị loại khỏi Agent tài liệu.

Đề xuất kỹ thuật: prompt hướng dẫn model tuân thủ ngân sách, bộ điều phối kiểm tra/chặn khi hết ngân sách; chỉ nhắc trong prompt chưa tạo giới hạn bắt buộc. Chưa triển khai. Agent không tự mở rộng phạm vi nguồn để tìm đủ kết quả.

### 5.5. Định hướng tương lai: triển khai nội bộ và kiểm soát dữ liệu ra ngoài

Nguyên xác định sản phẩm hiện tại dùng như notebook học tập cho mọi người; triển khai nội bộ để tương lai. Giữ ghi chú tham khảo dưới đây cho giai đoạn đó, không dùng làm tiêu chí bắt buộc của SCRUM-317. Công tắc web optional do admin kiểm soát vẫn là hướng mở rộng đã nêu ở mục 4; cấp áp dụng chưa chốt. Các đề xuất này chưa được duyệt và không bảo đảm không thể lộ dữ liệu; các kiểm soát quyền/khóa/xác thực hiện hành không bị hoãn theo định hướng tương lai này.

- Admin đặt khả năng tối đa; người dùng chọn dùng hay không trong khả năng được cấp. Backend kiểm chính sách ở mỗi lần thực thi công cụ, không chỉ ẩn nút hoặc nhắc trong prompt. Web bị tắt thì không cấp công cụ web cho Agent và chặn lời gọi duyệt/tìm web ở nơi thực thi. Chưa chốt mặc định; đề xuất ban đầu tắt web.
- Tách chính sách web khỏi chính sách gọi model/provider bên ngoài. Tắt web không có nghĩa dữ liệu đã ở hoàn toàn nội bộ: nội dung vẫn có thể đi qua chat, embedding, rerank, compact, dịch vụ media và telemetry. Đề xuất admin chọn provider/endpoint được phép, BYOK không tự vượt chính sách này; có cấu hình dùng model nội bộ nếu cần.
- Nếu bật web: đề xuất dùng nhánh tìm web tách khỏi lịch sử/passages nội bộ, chỉ nhận truy vấn công khai đã được người dùng xem và duyệt. Không tự ghép văn bản tài liệu, lịch sử hoặc bản tóm tắt nội bộ vào truy vấn. Kết quả web là dữ liệu không tin cậy, không được đổi quyền hay chính sách gọi công cụ. Đây là biện pháp giảm rủi ro, duyệt truy vấn không tự chứng minh truy vấn không chứa bí mật.
- Giới hạn đích kết nối đi ra, kiểm URL/redirect và chặn đích mạng nội bộ ngoài phạm vi được phép; áp dụng cả các đường tải nội dung bên ngoài trong tool hoặc renderer. Không chỉ kiểm một công cụ `web_search` rồi để đường khác đi ra tùy ý.
- Quyền và bộ lọc nguồn do core/backend kiểm, không giao cho model quyết định; công cụ và nội dung ngoài không được nâng quyền. Audit lưu quyết định/chức năng/đích đã gọi và trạng thái, không mặc định lưu nội dung riêng tư hay khóa.
- Cần kiểm chứng bằng dữ liệu giả các tình huống: admin tắt web nhưng người dùng/tài liệu yêu cầu bật; web cố khiến Agent gửi dữ liệu nội bộ ra ngoài; BYOK trỏ provider không được phép. Chưa có triển khai hay kết quả test trong SCRUM-317.

Tham khảo: [OWASP Prompt Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html), [OWASP AI Agent Security](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html), [Sensitive Information Disclosure](https://genai.owasp.org/llm2026/llm022026-sensitive-information-disclosure/). Các nguồn khuyến nghị kiểm quyền ở ranh giới công cụ và kiểm soát luồng dữ liệu; không chứng minh cấu hình đề xuất đã an toàn tuyệt đối.

### 5.6. MCP OAuth — phân tích giao diện và dữ liệu còn thiếu

Luồng cấp quyền, một workspace mỗi kết nối và tự gia hạn đã chốt ở mục 4. Nguyên ủy quyền agent chọn thời hạn theo best practice ngày 29/12/2026. Cấu hình ban đầu:

| Thành phần | Thời hạn và hành vi |
|---|---|
| Access token MCP | Tối đa 1 giờ; ứng dụng dùng refresh token để xin access token mới, không yêu cầu người dùng đồng ý lại mỗi giờ |
| Refresh token | Idle timeout 7 ngày tính từ lần cấp/refresh thành công gần nhất; giới hạn tuyệt đối 30 ngày từ lần cấp quyền ban đầu, hết mốc nào trước thì hết hạn |
| Rotation | Mỗi lần refresh thành công cấp refresh token mới, vô hiệu token cũ; giữ liên kết chuỗi để phát hiện tái sử dụng và thu hồi chuỗi bị ảnh hưởng. Việc rotate không đặt lại mốc tuyệt đối 30 ngày |
| Thu hồi | Thu hồi kết nối chặn refresh và chặn các request MCP tiếp theo của kết nối đó bằng kiểm tra trạng thái quyền; không đợi hết access token 1 giờ. Hạ quyền/xóa thành viên được kiểm theo quyền hiện tại |
| Kết nối lại | Khi refresh hết hạn hoặc kết nối bị thu hồi, yêu cầu đi lại luồng cấp quyền; thời hạn token không vượt thời hạn quyền/kết nối |

[RFC 9700 mục 4.14](https://www.rfc-editor.org/rfc/rfc9700.html#section-4.14) và [OWASP OAuth2](https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html) hướng dẫn bảo vệ/rotation refresh token và hết hạn do không hoạt động; RFC để authorization server chọn thời hạn. Các mốc 1 giờ, 7 ngày và 30 ngày là lựa chọn thiết kế cho KnowPathAI, không phải yêu cầu định lượng của chuẩn. Tham khảo thêm [MCP Authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) và [OAuth refresh tokens](https://oauth.net/2/refresh-tokens/). Chưa có code hay kiểm thử khả năng tương thích client.

Database hiện có `mcp_tokens` gắn một `workspace_id`, scope `READ`/`READ_WRITE`, `expires_at` có thể rỗng. Chưa thấy mô hình MCP OAuth client, authorization code, grant và refresh token trong các migration hiện có; `user_sessions.refresh_digest` là phiên đăng nhập người dùng, không tự coi là refresh token của ứng dụng MCP. Cần phân tích bổ sung schema/contract với Tuấn khi triển khai luồng OAuth; không sửa migration đã có hay code trong task này.

Mỗi lần kết nối chọn một workspace theo xác nhận Q25. Cơ chế thu hồi tách theo kết nối/workspace và ngăn refresh từ quyền đã thu hồi; contract và schema triển khai còn cần phối hợp với Tuấn.

OAuth có cơ chế thu hồi: [RFC 7009](https://www.rfc-editor.org/rfc/rfc7009.html) bổ sung endpoint thu hồi token; chủ tài nguyên cũng có thể thu hồi quyền đã cấp. Khả năng vô hiệu access token ngay phụ thuộc triển khai, không tự có chỉ vì dùng JWT/OAuth. KnowPathAI đã chọn kiểm trạng thái kết nối ở đầu lời gọi mới. Theo Q63, lời gọi/tác vụ đã được nhận hợp lệ vẫn hoàn tất, không bị hủy chỉ vì kết nối bị thu hồi sau đó. Với job Q61, việc ứng dụng gọi lấy trạng thái/kết quả sau thu hồi là lời gọi mới và sẽ bị từ chối; không nhầm việc job chạy xong với quyền tiếp tục đọc kết quả qua kết nối đã thu hồi.

### 5.7. Chọn model đơn giản và nguồn khóa

Nguyên yêu cầu làm basic sau khi xem các cách chọn model/nguồn khóa: chỉ chọn model trong chat và nhập khóa riêng ở Cài đặt. Một request chọn đúng một cấu hình kết nối và một nguồn khóa.

Tham khảo tài liệu chính thức:

- [Open WebUI — Connect a provider](https://docs.openwebui.com/getting-started/quick-start/connect-a-provider/): model xuất hiện trong bộ chọn theo connection; Prefix ID giúp phân biệt hai connection cung cấp cùng model.
- [LibreChat — First conversation](https://www.librechat.ai/docs/quick_start/first_chat): cấu hình khóa theo endpoint; endpoint đặt `user_provided` thì người dùng nhập khóa, hoặc triển khai dùng khóa chung. Đây là lựa chọn cấu hình endpoint, không tự hiểu họ luôn hiện công tắc hệ thống/BYOK cho mỗi lượt chat.
- [OpenRouter — BYOK](https://www.openrouter.ai/docs/guides/overview/auth/byok): có cấu hình ưu tiên BYOK và fallback sang shared capacity; có lựa chọn chặn fallback. Không tự sao chép fallback sang nguồn khóa khác vì Q32 đã chốt báo lỗi BYOK.

Nguyên đã đồng ý quy tắc basic sau khi được giải thích: có khóa riêng phù hợp thì dùng, không có thì dùng hệ thống nếu model được cung cấp và còn quota; mỗi request một nguồn khóa, BYOK lỗi thì báo, không tự đổi nguồn khóa. Chi tiết ở mục 4. Không áp dụng thay đổi này sang job nền ngoài chính sách HLD đã có.

### 5.8. Tham khảo duyệt phiên bản công khai — Q40

Nguyên yêu cầu admin là chốt cuối và lo chi phí duyệt khi Wiki thường xuyên thay đổi. Các ví dụ chính thức về quy trình xuất bản tài liệu, không tự suy thành mọi sản phẩm đều có cùng chính sách kiểm duyệt nền tảng/AI:

- [GitBook — Change requests](https://gitbook.com/docs/guides/editing-and-publishing-documentation/how-to-collaborate-on-change-requests): bản sửa tách khỏi nội dung đang live, xem diff/preview rồi merge để công khai. Review là tùy chọn trong hướng dẫn; có thể kết hợp merge rules để kiểm soát chặt hơn, không khẳng định mọi GitBook đều bắt admin duyệt.
- [Document360 — Article status](https://docs.document360.com/docs/article-status): bài đã xuất bản có thể có draft đang sửa; người đọc tiếp tục thấy bản đã xuất bản cho tới khi draft được xuất bản lại. [Workflow designer](https://docs.document360.com/docs/workflow-designer) hỗ trợ cấu hình các bước soạn/duyệt/xuất bản.
- [MediaWiki — Approved Revs](https://www.mediawiki.org/wiki/Extension:Approved_Revs): extension cho admin đánh dấu revision đã duyệt làm bản hiển thị ở URL chính. Có thiết lập tự duyệt theo quyền người sửa, có thể tắt để yêu cầu duyệt thủ công. Không phải hành vi mặc định của mọi wiki và không tự coi mọi revision/link phụ đã được khóa theo bản duyệt.

Nguyên đã chốt nghiệp vụ: khi muốn publish/cập nhật nội dung công khai thì admin duyệt cuối; Q68 yêu cầu publish bản mới nhất. Nếu Wiki đã được sửa sau khi gửi duyệt, admin phải xem bản mới nhất để quyết định, không tiếp tục publish bản gửi cũ. Nếu nội dung đổi trong lúc admin xem, thiết kế cần phát hiện và tải bản mới để kiểm tra trước khi duyệt, tránh tự công khai nội dung chưa được xem. Không thêm màn chọn revision cũ để publish.

Thiết kế đề xuất để thực hiện: bản Wiki trong workspace được sửa bình thường; bản công khai giữ nội dung đã duyệt cho tới lần publish tiếp theo. Màn admin có thể có diff, cảnh báo AI và toàn bộ nội dung mới nhất; quyết định lưu gắn đúng nội dung được duyệt. AI quét lỗi thì admin tự kiểm tra theo Q66; kết quả quét bản cũ không được trình bày là kết quả của bản mới. Snapshot/diff và cách kiểm phiên bản là chi tiết thiết kế chưa triển khai, không phải yêu cầu thêm luồng duyệt phức tạp. Q69 từ chối chỉ cần ghi lý do.

Khi thiết kế phải phân tích revision/snapshot cho toàn bộ nội dung xuất bản, gồm đồ thị, liên kết, tệp hiển thị và kết quả tìm kiếm công khai; không để URL phụ trả bản sửa chưa duyệt. Schema hiện `publication_pages` chỉ trỏ `page_id`, chưa có ràng buộc snapshot/revision cho bản công khai. Đây là khoảng trống thiết kế để đáp ứng bước duyệt cuối đã chốt, chưa sửa code/migration.

### 5.9. Tham khảo citation WeKnora — Q45

Đã đọc source local theo yêu cầu Nguyên, chưa chạy model:

- `reference/WeKnora/internal/modelcontext/citations.go`, `citationEnabledProtocolPrompt`: model phải đặt citation cạnh nhận định được nguồn hỗ trợ, chỉ trích chunk/url có kết quả công cụ cho tác vụ hiện tại; mỗi chunk chỉ chứng minh nội dung riêng của nó, không được dùng đại diện cả tài liệu. Câu trích nguyên văn phải có trong chunk được trỏ tới; nguồn trong lịch sử cần truy xuất lại trước khi trích.
- Cùng file, `ExpandText`/`citationTag`: code chỉ mở rộng source handle đã đăng ký và được phép làm bằng chứng cho lượt hiện tại; handle bịa/không đủ điều kiện bị loại khỏi citation. Bộ xử lý stream giữ tag đang dở, tránh đẩy tag chưa hoàn chỉnh tới UI. Đây là kiểm định danh/nguồn của citation, không tự chứng minh ý nghĩa câu trả lời đúng.
- `chat_pipeline/references.go` chuẩn bị danh sách nguồn cho registry; `chat_pipeline/citation_sources.go` giữ từng nguồn có ID/vị trí/revision riêng. Trong các luồng đã đọc chưa thấy bước hậu kiểm ngữ nghĩa độc lập đối chiếu mọi nhận định với passage rồi sửa lại đáp án; yêu cầu citation phải hỗ trợ nhận định hiện được nhắc trong prompt. Không kết luận toàn bộ codebase không có cơ chế khác hoặc model luôn tuân thủ.

Các file tham khảo nằm ngoài repo knowpath-ai, dưới workspace Capstone. Q45 đã chốt yêu cầu; chưa tự chọn thuật toán hoặc thư viện kiểm chứng citation theo WeKnora.

### 5.10. Tham khảo chống ghi đè Wiki — Q62 đã chốt hành vi

Đã đọc source local WeKnora, chưa chạy thử:

- `reference/WeKnora/internal/application/repository/wiki_page.go:209`, `UpdateWithRevision`: lưu revision và cập nhật trang trong transaction. Phần cập nhật ở dòng 247 trở đi dùng phiên bản kỳ vọng trong điều kiện cập nhật; không cập nhật được bản tương ứng thì báo xung đột thay vì ghi đè vô điều kiện.
- `reference/WeKnora/internal/application/repository/wiki_page_write_snapshot.go:13`: trong transaction ngắn, khóa hàng và kiểm snapshot mà model thực sự đã đọc. Không giữ khóa DB suốt thời gian model sinh nội dung.
- Luồng ingest trong `internal/application/service/wiki_ingest_page_retry.go` và `wiki_ingest_batch.go` có retry giới hạn, tải bản hiện tại rồi xử lý lại; không chỉ gắn số phiên bản mới vào nội dung AI đã sinh từ bản cũ. Không suy ra mọi công cụ MCP của họ đều có cùng chính sách retry.

Ở KnowPathAI, `V3__chat_and_wiki.sql` đã có `wiki_revisions` với `version` và khóa theo trang/phiên bản. Lưu lịch sử revision chưa tự giải quyết xung đột khi hai tác vụ cùng sửa; API ghi Wiki còn cần thiết kế kiểm phiên bản cơ sở và cập nhật nguyên tử. Không sửa migration hay triển khai code trong task này.

Ví dụ: AI đọc bản 7, người dùng lưu bản 8 trước khi AI xong. Thiết kế đề xuất mang `base_version = 7` từ lúc đọc tới lúc lưu; thấy bản hiện tại đã là 8 thì từ chối ghi đè. Nguyên đã chọn hành vi basic: báo trang đã thay đổi và yêu cầu thử lại; lần thử lại đọc bản mới nhất rồi sinh lại. Không tự merge hoặc tự retry xung đột. Chi tiết contract và cập nhật nguyên tử còn cần thiết kế. Không thêm luồng A nhận Markdown ngoài. Tham khảo thêm [MediaWiki Edit API](https://www.mediawiki.org/wiki/API:Edit), tham số `baserevid`/`basetimestamp` dùng để phát hiện xung đột.

### 5.11. Rà soát trước khi chốt bản dùng để triển khai

Nguyên yêu cầu chốt các băn khoăn quan trọng để dùng làm nền triển khai cả kỳ, không dự kiến đổi nghiệp vụ nhiều. Đã nhận câu trả lời đến Q78, xác nhận Research có PDF và điều chỉnh ngân sách Research thành 50 lượt tìm. Q44/Q72 cũng đã chốt: eval chỉ cho đội phát triển/testing, giữ báo sai với gói nội dung người dùng chủ động gửi. Vòng phỏng vấn nghiệp vụ kết thúc; các thông số/contract cần nghiên cứu không chuyển thành câu hỏi UX vụn hoặc tự coi đã được kiểm chứng. Task hiện vẫn là phân tích, chưa bắt đầu code.

Đối chiếu lại DOCX gốc và tài liệu repo:

- DOCX có yêu cầu người học báo câu trả lời/citation sai. `answer_reports` đã có trong V3; `docs/db/design.md` ghi OWNER/ADMIN workspace xử lý. Q72 Nguyên đã chốt giữ chức năng, chỉ cho bên xử lý xem câu hỏi, câu trả lời/citation và lý do được người dùng gửi. Vai trò cụ thể đối chiếu ma trận Tuấn theo Q29; không dùng liên kết báo cáo làm cửa mở toàn bộ chat riêng tư.
- DOCX quy định nguồn thô bị ẩn mặc định khi chia sẻ Wiki công khai; không cần hỏi như một tính năng mới hoặc tự công khai tài liệu gốc cùng Wiki.
- HLD yêu cầu core kiểm vai trò workspace cho mọi request, gồm chat/MCP. Không tự coi chủ chat được miễn kiểm quyền workspace hiện tại. Chi tiết tích hợp theo auth/workspace, không tạo một chế độ quyền riêng của qa.
- HLD đã chốt token nội bộ/audience, core gọi ai, job qua RabbitMQ và job nền không dùng BYOK. X04 cần phân tích luồng lỗi/kiểm chứng theo nền này, không cần hỏi lại người dùng để chọn cơ chế nền tảng khác.

### 5.12. Tham khảo Research và file trong chat của WeKnora — Q76/Q77

Đã đọc bản local `reference/WeKnora` tại commit `e094815`, chưa chạy ứng dụng/model:

- `config/builtin_agents.yaml:49–74`: có `builtin-smart-reasoning`, dùng ReAct và cấu hình `max_iterations: 50`. `internal/agent/engine.go`, `withinIterationBudget`/`runRoundTools`: giới hạn là vòng điều phối model/công cụ, một vòng có thể chứa nhiều tool call; không tương đương 50 lượt tìm của KnowPathAI.
- `internal/types/custom_agent.go`: có hằng `BuiltinDeepResearcherID` và ID trong thứ tự hiển thị, nhưng registry khởi tạo rỗng rồi nạp từ YAML. Cấu hình YAML hiện tại không định nghĩa `builtin-deep-researcher`; tài liệu `website-docs/03-features/07-agent.md:153` cũng nêu điều này. Chưa thấy một preset Deep Research được đăng ký sẵn trong cấu hình đang đọc; không kết luận sản phẩm không thể làm nghiên cứu bằng Agent tùy chỉnh.
- `internal/agent/finalize.go:253`, `handleMaxIterations`: hết ngân sách thì tổng hợp câu trả lời cuối từ quá trình đã chạy; lỗi tổng hợp vẫn được báo ra. Có kiểm tra vòng lặp không tiến triển trong engine. Có thể tham khảo kiểm giới hạn trong code và bước tổng hợp, không chỉ ghi giới hạn trong prompt.
- `website-docs/03-features/18-chat-experience.md:103–112` và `internal/handler/session/artifact_download.go:154`: có luồng Agent tạo file trong sandbox, thu thập/lưu file gắn với câu trả lời rồi xem/tải trong chat. Đây là khả năng tạo file chung, chưa chứng minh có luồng Deep Research xuất PDF dựng sẵn. Không tự sao chép kiến trúc sandbox/chạy mã sang KnowPathAI chỉ để xuất báo cáo.

Sau tham khảo, Nguyên đổi ngân sách Research thành 50 lượt tìm tổng; chat thường giữ 3. Q77 được làm rõ bằng xác nhận riêng: xem báo cáo ngay trong chat và có nút tải PDF. Thiết kế cần bảo đảm PDF là bản xuất từ đúng báo cáo đã lưu, có nguồn/citation và kiểm quyền tải theo hội thoại; chưa chọn thư viện render hoặc triển khai code. Lỗi xuất PDF cần có trạng thái riêng, không làm mất báo cáo chat đã sinh thành công; đây là đề xuất xử lý kỹ thuật để triển khai tiếp.

### 5.13. Đối chiếu tài liệu liên module trên dev trước khi bàn giao

Đã cập nhật nhánh bằng fast-forward tới `origin/dev` commit `e024048`, gồm phân tích tài khoản/quyền SCRUM-323 và Wiki SCRUM-319. Đọc tài liệu đã merge không được hiểu là các bên đã xác nhận đầy đủ giao diện của SCRUM-317.

| Tài liệu/điểm đối chiếu | Kết quả áp dụng hoặc còn mở |
|---|---|
| Tuấn, [ma trận vai trò](../../research/sprint-1/05-tuan.md#ma-trận-vai-trò) | Đã có tài liệu, không còn trạng thái chờ bảng trống. M1 xác nhận quyền tải lên/sửa và ẩn/lưu trữ nguồn; T1 xác định OWNER/ADMIN gửi yêu cầu công khai, không thay quyền PLATFORM_ADMIN duyệt cuối theo spec này. Các dòng đề xuất của Tuấn giữ đúng nhãn đề xuất; không suy quyền chat/báo sai/ghi Wiki từ quyền generation |
| Tuấn, [danh sách chờ xác nhận](../../research/sprint-1/05-tuan.md#danh-sách-chờ-xác-nhận), N1/N3 | Tài liệu đã dẫn xác nhận Nguyên 28/12 về lỗi tạm thời/cấu hình, refresh cookie và cửa sổ access đăng nhập 15 phút. Kế thừa các xác nhận này; không ghi rằng chưa có bất kỳ xác nhận nào. Không dùng cửa sổ 15 phút của login thay chính sách thu hồi MCP |
| Tuấn, N2/N4/N5 | Vị trí TTS trong Gateway đã thống nhất; model giọng Việt để nghiên cứu tiếp. Giới hạn job/đăng nhập sai và contract trạng thái công khai chốt khi LLD; yêu cầu admin duyệt cuối mới nhất đã rõ, không tự cho AI chuyển PUBLIC |
| Hải Đăng, [chức năng/quyền](../../research/sprint-1/03-hai-dang.md#dữ-liệu-và-quyền-theo-chức-năng) | Có đề xuất kiểm base version, proposal/diff và xác nhận nội dung trước ghi. Luồng B của 317 dùng AI Wiki rồi quy trình lưu của module Wiki; chưa tự kết luận mọi kết quả AI được ghi ngay mà không cần quy trình xác nhận của Wiki |
| Hải Đăng, kiểm quyền trước ghi so với Q63 | Contract cần phân biệt trạng thái kết nối MCP với quyền thành viên/nguồn và phiên bản. 317 đã chọn tác vụ hợp lệ được tiếp nhận tiếp tục sau thu hồi kết nối; điều đó không bỏ kiểm base/version hoặc tự quyết định mọi trường hợp mất quyền. Ghi rõ cần đối chiếu, không sửa lựa chọn của Nguyên thành hủy job trước lưu |
| Hải Đăng, bản công khai | Tài liệu đang bám V6/DB: sửa revision đưa publication về PENDING; chưa có published pointer/snapshot. Giữ bản công khai đã duyệt trong lúc sửa tiếp ở mục 5.8 là đề xuất thiết kế cần đối chiếu, không phải tính năng đã có. Quy tắc bắt buộc đã chốt: không phục vụ bản chưa được admin duyệt, khi publish dùng bản mới nhất |

## 6. Câu hỏi còn mở

### 6.1. Vòng chốt nghiệp vụ — đã kết thúc, Q44/Q72 đã được xác nhận

- Q70, Q78 — Đã chốt OAuth và token MCP thủ công; token thủ công cho chọn hạn sử dụng, không suy từ hạn access/refresh OAuth. Giá trị mặc định/danh sách hạn là chi tiết thiết kế còn mở; đề xuất 90 ngày/không hết hạn chưa được xác nhận riêng.
- Q71 — Đã chốt MCP không tạo chat tương ứng trên UI KnowPathAI. Còn thiết kế contract `ask`/ngữ cảnh đầu vào; audit/usage theo nền hiện có.
- Q72 — Đã chốt giữ báo câu trả lời/citation sai và gói dữ liệu người dùng chủ động gửi như mục 4. Không hỏi lại có giữ chức năng hay không; còn thiết kế contract dữ liệu/quyền đọc gói báo cáo, không mở quyền đọc cả chat.
- Q44 — Đã chốt evaluation chỉ cho đội phát triển/testing, loại khỏi giao diện Admin sản phẩm. Còn đồng bộ khác biệt DOCX/mock, không giữ trạng thái tạm gác hoặc tự bỏ hoạt động kiểm thử AI.
- Q73 — Đã chốt nút Web Search và người dùng đồng ý, trong giới hạn admin bật/tắt. Cách UI biểu diễn thuộc thiết kế, không cần hỏi thêm từng nút hoặc popup.
- Q74, Q75 — Research thuộc kỳ dự án, được dùng riêng web khi chưa có tài liệu nếu admin cho phép và người dùng đồng ý. Không bật web thì nguồn chỉ trong workspace được chọn/theo quyền.
- Q76 — Đã chốt Research 50 lượt tìm tổng theo tin mới nhất của Nguyên, dừng sớm khi đủ; chat thường 3 lượt. Nghiên cứu WeKnora mục 5.12; không đồng nhất vòng ReAct với lượt tìm hoặc coi 50 là thông số đã benchmark. Còn thiết kế trần truy vấn con/thời gian và kiểm giới hạn thực sự.
- Q77 — Đã xác nhận báo cáo hiện trong chat và tải được PDF; không tự ghi Wiki. Còn contract báo cáo/file/trạng thái render, cách xuất citation và quyền tải; không cần hỏi lại PDF hay chỉ chat.

### 6.2. Thiết kế, đối chiếu và trạng thái các phần đã trao đổi

- Nguyên: chốt thông số ngân sách lịch sử, ngưỡng compact, giới hạn summary và kiểm chứng chất lượng model tóm tắt từ bản nháp mục 5.1; chưa coi 8.000–10.000 token hoặc 70/30 là cấu hình đã kiểm chứng.
- Minh và Nguyên: xác nhận retrieve contract, bộ lọc scope, metadata citation, tham số mà qa được điều chỉnh, cách tìm/đọc bổ sung cho Agent và nơi tích hợp cross-encoder (mục 5.2). Chưa có xác nhận; mốc phối hợp hiện tại 29/12.
- Trần số truy vấn song song/tool call và thời gian cho F16 (3 lượt tổng đã chốt ở mục 5.4); cách kiểm tra trích dẫn và nơi áp quota theo task tách riêng.
- F14/Q13 — Hành vi nguồn chưa sẵn sàng đã chốt ở Q56/mục 4: không thông báo từng file khi hỏi folder; chỉ giải thích khi hỏi rõ/chọn file chưa dùng được. Bỏ đề xuất tự báo số file sẵn sàng hoặc popup chọn tiếp trước đó. Cơ chế xác định trạng thái theo metadata/contract để thiết kế, không giao model tự đoán.
- F14 — Mock UI `docs/ui/qa-admin.md` hiện cố ý bỏ bộ chọn scope, chưa bao phủ yêu cầu đã chốt; chưa sửa mock trong task phân tích.
- F16/Q18 — Số lượt/cách đếm đã chốt qua Q59 ở mục 5.4, không hỏi lại. Các trần kỹ thuật khác và cơ chế hủy/lưu trạng thái còn cần thiết kế; không tự thêm gợi ý web mặc định.
- Web/Q19–Q20, Q73 — Web optional do admin bật/tắt, có nút Web Search và người dùng đồng ý; không tự tìm vì thiếu nguồn. Không dùng bản nháp triển khai nội bộ mục 5.5 làm điều kiện hoàn thành phân tích hiện tại. Web/Research vẫn thuộc phạm vi kỳ dự án; còn thiết kế cách triển khai và kiểm chứng.
- F36 — Q22–Q26 chốt OAuth và thời hạn mục 5.6; Q70/Q78 chốt token thủ công cho chọn hạn. Trạng thái checkbox và contract từng tool thiết kế theo phạm vi được cấp; quyền/schema tích hợp theo tài liệu Tuấn. Q21 về triển khai nội bộ để tương lai, không trì hoãn Research/Web hiện tại.
- F36/Q27 — Đã chốt tách quyền xóa ở mục 4. Scope database hiện chỉ READ/READ_WRITE; cần bổ sung thiết kế scope/contract, không sửa migration hiện có trong task này.
- F36/Q28 — Đã chọn chỉ B ở mục 4. Hải Đăng xác nhận giao diện nhận yêu cầu/nguồn, xử lý AI và quy trình ghi/duyệt/revision; DOCX có tên `write_page` nhưng không quy định input schema, cần đồng bộ contract theo B. A chưa làm, không tự thêm tool ghi Markdown trực tiếp.
- F36/Q29 — Đã có ma trận Tuấn, đối chiếu mục 5.13. Phân biệt quyền ẩn/lưu trữ nguồn M1 đã xác nhận với ánh xạ công cụ Xóa còn cần contract source. Các quyền chat/báo sai/ghi Wiki và OAuth chưa có đầy đủ trong ma trận; giữ phụ thuộc theo từng hành động, không tiếp tục ghi rằng chưa có tài liệu Tuấn.
- F37 — Q30–Q32 đã chốt luồng chọn model/khóa ở mục 4; còn cần phân tích quota, phạm vi tác vụ dùng khóa, quản lý/kiểm tra khóa. Fallback hệ thống trước khi stream vẫn theo yêu cầu hiện có, lỗi BYOK không tự đổi nguồn khóa.
- F38/Q34 — Chuyển sang task nghiên cứu quota/tiền/token/API riêng theo yêu cầu Nguyên; xem mục 9. Đề xuất reset tháng/không cộng dồn trước đó chưa được duyệt, không dùng làm chính sách hiện tại.
- F38/Q35 — Nguyên để trống câu trả lời. Chưa chốt hành vi khi hết quota; giữ câu hỏi trong task nghiên cứu riêng: còn xem tài liệu/lịch sử không, cách tính BYOK, tác vụ nền và request đang chạy. Không tự hiểu bỏ trống là đồng ý đề xuất chỉ chặn AI mới.
- F38/Q36 — Đã chốt nghiệp vụ ở mục 4; Tuấn xác nhận hiệu lực với phiên/token đang có, không tự đổi thời hạn token đăng nhập/MCP.
- F38/Q37 — Đã chốt phải có lý do/audit/thông báo ở mục 4; còn nội dung hiển thị và kênh thông báo, phối hợp Tuấn/Khoa.
- F38/Q38, Q65 — Nguyên đã xác nhận hệ thống xóa mềm, không hỏi lại xóa mềm/xóa vĩnh viễn hoặc thêm điều kiện chuyển chủ để xử lý tài khoản. Quyền quản lý workspace sau khi chủ bị xóa còn cần đối chiếu luồng auth/workspace; không tự trao quyền admin đọc chat riêng. Ma trận quyền thành viên vẫn theo Q29, không biến tích hợp thành vòng phê duyệt nghiệp vụ mới.
- F39/Q39 — Đã chốt admin duyệt cuối cho mọi bản công khai ở mục 4; không có tự công khai chỉ vì AI scan pass. Q66 chốt scan lỗi thì admin tự kiểm tra; Q69 từ chối ghi lý do, không thêm workflow riêng.
- F39/Q40, Q68 — Luồng gửi publish qua admin và publish bản mới nhất đã chốt ở mục 4, không hỏi lại. Chi tiết lưu bản công khai, diff và kiểm đúng nội dung mới nhất khi duyệt theo mục 5.8 còn cần thiết kế.
- F39/Q41 — Đã chốt admin xem xét báo cáo ở mục 4; mức ưu tiên, lý do xử lý và quy trình khẩn cấp còn mở.
- F40/Q42 — Đã đồng ý dưới dạng mở rộng nếu triển khai được. Khi thiết kế cần xác minh loại job có hỗ trợ retry, quyền admin và cơ chế job hiện hành; không tự cho retry job đang chạy/đã thành công hay gây trùng dữ liệu.
- F40/Q43 — Dashboard và thông báo trong app đã chốt ở mục 4; ngưỡng/phân loại sự cố và chống lặp chưa chốt.
- F40/Q44 — Nguyên đã xác nhận chỉ để evaluation cho đội phát triển/testing, không hiển thị trên Admin sản phẩm. DOCX mục F40 và mock hiện còn nội dung cũ; cần đồng bộ khi sửa các tài liệu/giao diện đó. Không có yêu cầu tự tắt chat/model hoặc cảnh báo điểm eval trên sản phẩm.
- Vòng sâu F13/Q45 — Yêu cầu từng nhận định có citation đã chốt ở mục 4; kết quả so sánh WeKnora ở mục 5.9. Cách kiểm chứng ngữ nghĩa/định danh và xử lý citation sai còn cần thiết kế/nghiên cứu, không hỏi lại yêu cầu citation đã chốt hoặc hứa có bộ kiểm ngữ nghĩa hoàn hảo.
- Vòng sâu F13/Q46 — Đã chốt lấy cả hai nguồn và nói rõ mâu thuẫn ở mục 4; không tự chốt ưu tiên nguồn nào để thay cho việc trình bày hai bên.
- Vòng sâu F13/Q47 — Đã chốt cho tính toán từ nguồn ở mục 4, có thể sai; cơ chế dùng công cụ tính/kiểm phép tính chưa được chọn. Không tự coi đã có bảo đảm kiểm đúng mọi phép tính.
- Vòng sâu F13/Q48 — Đã ghi phản hồi ở mục 4; đề xuất hậu kiểm rồi sửa tối đa một lần trước đó không được duyệt. Việc kiểm định danh/quyền nguồn khi stream và kiểm chứng chất lượng vẫn cần thiết kế, không suy thành đã có cơ chế kiểm ngữ nghĩa hoàn hảo hay tự đổi nội dung đã gửi.
- Vòng sâu F13/Q49 — Đã chốt cho cả nguồn bị xóa và citation không dùng được khi nguồn thay đổi ở mục 4: chat giữ nguyên, citation xám, không hiện đoạn trích. Cơ chế phát hiện nguồn thay đổi và chi tiết thao tác citation xám còn cần thiết kế; không tự thêm lưu mọi phiên bản file gốc.
- Vòng sâu F13/Q50 — Đã chốt gửi thêm được, tin nhắn xám/chờ đến lượt ở mục 4. Giới hạn hàng đợi, hủy tin đang chờ và snapshot phạm vi/model cho tin chờ cần thiết kế tiếp; không hỏi lại phần UX đã chốt.
- Vòng sâu F13/Q51 — Đã chốt tiếp tục xử lý và lấy lại kết quả khi reconnect/reload ở mục 4. Cần thiết kế request ID/trạng thái và lưu kết quả; chưa chọn thư viện hoặc cam kết replay mọi token stream. Không biến reload thành yêu cầu sinh mới.
- Vòng sâu F13/Q52 — Đã chốt giữ phần dở khi lỗi ở mục 4; cách lưu phiên bản khi retry còn cần thiết kế, không coi phần dở là hoàn chỉnh.
- Vòng sâu F13/Q53 — Đã chốt hỏi làm rõ khi thiếu ngữ cảnh ở mục 4; prompt chi tiết thiết kế sau.
- Vòng sâu F13/Q54 — Đã chốt cứ trả lời từ thông tin truy xuất, không bắt kiểm kê/báo số phủ kiểu 6/10; không thêm luồng báo độ bao quát hay tổng hợp đủ mọi file thành điều kiện trả lời. Không vì vậy cho phép bịa số lượng hoặc khẳng định đã đọc tài liệu chưa đọc; yêu cầu bám bằng chứng vẫn giữ.
- Vòng sâu F13/Q55 — Nguyên xác định tùy prompt; không biến đề xuất nhãn ví dụ/logic riêng thành requirement bắt buộc. Prompt điều khiển mức giải thích và ví dụ trong ràng buộc nguồn/citation đã có.
- Vòng sâu F14/Q56–Q58 — Đã chốt ở mục 4. Còn cần thiết kế lọc trạng thái/quyền hiện tại và lưu cấu hình theo request; không hỏi lại cảnh báo file chưa sẵn sàng hay thời điểm áp dụng lựa chọn UI.
- Vòng sâu F16/Q59–Q60 — Đã chốt ở mục 4 và 5.4; thiết kế cách tính lượt khi retry nhánh lỗi phải tuân thủ 3 lượt tổng, không tự mở thêm lượt ngoài giới hạn.
- Vòng sâu F36/Q61 — Đã đồng ý job lâu trả mã/trạng thái và lấy tiến độ/kết quả sau; còn contract MCP cụ thể, cơ chế thông báo/polling và kiểm chứng.
- Vòng sâu F36/Q62 — Đã chốt giữ bản mới, báo xung đột/yêu cầu thử lại; lần thử lại đọc bản mới nhất. Không tự merge/tự retry. Nghiên cứu ở mục 5.10; còn thiết kế contract phiên bản cơ sở và kiểm nguyên tử khi lưu.
- Vòng sâu F36/Q63 — Đã điều chỉnh theo Nguyên: kiểm khi tiếp nhận, tác vụ hợp lệ đã nhận cứ hoàn tất; thu hồi chặn lần gọi mới/refresh. Bỏ đề xuất kiểm lại kết nối trước lưu để hủy job. Cần thiết kế contract trạng thái/kết quả theo Q61, không suy thành quyền gọi tiếp sau thu hồi hoặc quyết định về mất quyền thành viên/nguồn.
- Vòng sâu F37/Q64, Q67 — Đã chốt lưu nhiều khóa cùng provider, chọn khóa active bằng nút trong Cài đặt; quy tắc một khóa/request và lỗi BYOK giữ nguyên. Còn contract/trạng thái khi đổi hoặc xóa khóa đang active để thiết kế theo các quy tắc này.
- Vòng sâu F38/Q65 — Đã xác nhận xóa mềm theo quy ước toàn hệ thống; không hỏi lại như chính sách mới. Chi tiết tích hợp và quyền workspace theo Q38/Q29, không tự thêm chuyển chủ hoặc xóa vĩnh viễn.
- Vòng sâu F39/Q66 — Đã chốt quét AI lỗi thì admin tự kiểm tra và quyết định publish, thay đề xuất chặn publish tới khi quét thành công. Không coi quét lỗi là quét đạt.
- F39/Q68 — Đã chọn publish bản mới nhất; bỏ đề xuất duyệt bản gửi cũ khi đã có bản mới hơn. Chi tiết kiểm phiên bản lúc duyệt/lưu cần thiết kế, vẫn bảo đảm admin duyệt cuối đúng nội dung công khai.
- F39/Q69 — Đã chốt từ chối ghi lý do, giữ luồng basic; còn contract trạng thái và audit theo yêu cầu hiện có, không cần hỏi thêm một workflow sửa/duyệt riêng.
- Xóa nguồn qua MCP: theo xóa mềm chung Nguyên xác nhận Q65; quyền thực hiện theo ma trận Tuấn và module source của Minh. Không hỏi lại xóa thật hay ẩn, không tự thêm quyền vai trò ngoài ma trận.
- Quota AI theo người dùng đã chốt; mức hạn, kỳ tính, seats và cơ chế tính phí chờ task nghiên cứu riêng, không tiếp tục đào sâu trong vòng này.
- Quyền của VIEWER, quyền ghi Wiki; Tuấn xác nhận tích hợp quyền thu hồi token MCP theo lựa chọn của Nguyên ở mục 4.

## 7. Tiêu chí hoàn thành

- [ ] Khi đọc phần A thì mỗi chức năng có đầu vào, đầu ra và quyền, kiểm bằng cách đối chiếu bảng.
- [ ] Khi đọc minh chứng A thì có sơ đồ luồng thành công và ít nhất một nhánh lỗi, kiểm bằng mở sơ đồ.
- [ ] Khi đi theo dữ liệu mẫu thì thấy nơi kiểm quyền và nơi lưu dữ liệu khớp HLD và database, kiểm bằng đối chiếu tay.
- [ ] Khi đọc kịch bản F14 thì thấy phiên mở từ folder/file có nhãn và chỉ tìm trong phạm vi tương ứng, phiên không có nhãn tìm trong workspace hiện tại theo quyền; kiểm bằng đối chiếu nhãn, đầu vào retrieval và nguồn của bằng chứng trong ví dụ phân tích.
- [ ] Khi đối chiếu ngân sách tìm thì chat thường tối đa 3 lượt, Research tối đa 50 lượt và có dừng sớm, kiểm bằng bảng chức năng, quy tắc mục 5.4 và sơ đồ phần A; không nhầm với tổng số tool call/model call hoặc kết quả benchmark.
- [ ] Khi đối chiếu đầu ra Research thì báo cáo có citation hiện trong chat và có thể tải PDF, kiểm bằng yêu cầu Q77 và contract đầu ra trong bản phân tích; việc render/tải thực tế chưa kiểm chứng vì chưa triển khai.
- [ ] Khi xem luồng MCP thì có OAuth/token thủ công chọn hạn, không tạo chat web, tác vụ đã nhận chạy xong nhưng lời gọi mới sau thu hồi bị chặn, kiểm bằng sơ đồ MCP và bảng quyền; ma trận vai trò chưa xác nhận vẫn ghi rõ.
- [ ] Khi AI sửa Wiki từ bản cũ hoặc admin duyệt trong lúc Wiki vừa đổi thì không ghi đè/publish nội dung chưa được xem đúng bản, kiểm bằng hai sơ đồ ghi Wiki và công khai; không tự thêm merge hoặc direct Markdown write.
- [ ] Khi đối chiếu Q44 thì evaluation chỉ thuộc đội phát triển/testing và không là mục Admin sản phẩm, kiểm bằng phạm vi và bảng chức năng; khác biệt DOCX/mock được ghi rõ.
- [ ] Khi đối chiếu Q72 thì có nút báo sai và người xử lý chỉ nhận câu hỏi/câu trả lời/citation/lý do do người dùng gửi, kiểm bằng bảng chức năng và kịch bản không cho truy cập cả hội thoại qua báo cáo.
- [ ] Khi một bên liên quan xác nhận thì có tên và ngày trong bảng, kiểm bằng xem bảng; chưa xác nhận thì ghi còn mở.

### 7.1. Kiểm tra bàn giao

Kết quả kiểm tra bản tài liệu trước commit/push được cập nhật tại đây. Kiểm tra tài liệu không thay thế chạy dịch vụ, benchmark hoặc xác nhận contract từ các module.

- Đã rà nội dung theo các quyết định cuối, đối chiếu tài liệu Tuấn/Hải Đăng trên `dev` tại mục 5.13.
- `git diff --check`: đạt, không có lỗi khoảng trắng trong diff.
- Node/Prettier đã parse 5 file Markdown thay đổi; kiểm tra 33 liên kết nội bộ/anchor, 24 bảng đúng số cột và các khối mã đóng đủ: đạt. Kiểm tra này không thay thế renderer Mermaid.
- Phần B và minh chứng B của `02-nguyen.md` giữ nguyên so với nền `dev` `e024048`; chỉ đồng bộ phần A của SCRUM-317.
- Gitleaks 8.30.1 quét thư mục `docs` với `--redact --no-banner`: không phát hiện secret. Scanner dùng tạm ngoài repo, archive được đối chiếu SHA-256 với checksum release trước khi chạy; không thêm dependency vào dự án.
- Chưa chạy kiểm thử runtime/model, benchmark Research 50 lượt hoặc xuất PDF vì task này chỉ thay tài liệu.
- Sơ đồ đã kiểm tra thủ công luồng và khối mã; máy chưa có Mermaid CLI để render, không ghi là đã render thành công.

## 8. Tiến độ phỏng vấn theo tính năng

Bảng phản ánh yêu cầu đã trao đổi đến Q78, điều chỉnh Research 50 lượt và xác nhận cuối Q44/Q72, không phải trạng thái triển khai. Vòng phỏng vấn nghiệp vụ đã kết thúc; yêu cầu Chat/Agent/MCP/Gateway/Admin và Web/Research được ghi mục 4, đồng bộ phần A/sơ đồ của bản phân tích. Contract liên module, thông số context/retrieval và kiểm chứng thực tế còn mở như cột cuối; không tự ghi đã được đồng đội xác nhận. Quota/chi phí ở task riêng, cấu hình nội bộ ở tương lai.

| Tính năng | Vòng ngoài đã trao đổi/chốt | Trọng tâm vòng sâu còn mở |
|---|---|---|
| F13 — Chat có trích dẫn | Citation, mâu thuẫn/tính toán, nguồn mất, hàng chờ/reconnect/lỗi; hỏi làm rõ khi cần; báo sai gửi gói nội dung được chọn, không mở cả chat | Thông số context/compact, contract trạng thái/báo cáo/quyền và kiểm chứng; không hỏi lại nghiệp vụ đã chốt |
| F14 — Hỏi theo phạm vi | Vòng sâu chốt dùng nguồn ready không tự báo từng file, báo chọn lại khi nguồn duy nhất mất, cấu hình nguồn/model chốt lúc gửi | Contract lọc trạng thái/quyền hiện tại, lưu cấu hình request và cách kiểm chứng |
| F16 — Agent | Vòng sâu chốt 3 lượt tổng/dừng sớm và giữ kết quả tốt khi nhánh tìm lỗi | Trần query/tool call/thời gian, tính lượt khi retry, lưu trạng thái/hủy và kiểm chứng |
| Mở rộng — Research mode | Làm trong kỳ, được dùng riêng web có đồng ý; tối đa 50 lượt tìm/dừng sớm; báo cáo trong chat và tải PDF | Contract ngân sách/trạng thái/báo cáo/PDF, giới hạn truy vấn con/thời gian và kiểm chứng |
| Mở rộng — Web Search | Admin bật/tắt, có nút Web Search và người dùng đồng ý | Contract tìm web, nguồn/citation web và tích hợp Research; không tự tìm vì thiếu bằng chứng |
| F36 — MCP | OAuth và token thủ công cho chọn hạn, một workspace/kết nối, quyền, refresh/thu hồi; MCP không tạo chat web; Wiki qua AI (B); Q61–Q63 đã chốt | Contract hạn token/phiên bản/job, schema và kiểm chứng |
| F37 — Provider/BYOK/Gateway | Chọn model basic, ưu tiên BYOK khi có, nhiều khóa/provider và nút chọn active, lỗi/fallback và TTS | Contract quản lý/kiểm tra khóa, stream/hủy; chi phí tách sau |
| F38 — User/quota | Khóa/mở giữ dữ liệu, workspace không bị khóa kèm, lý do/audit/thông báo; xóa mềm theo quy ước chung | Tích hợp auth/workspace, phiên/MCP/job và lịch sử hành động; quota/tiền/token/API/seats tách task sau |
| F39 — Kiểm duyệt | Admin duyệt cuối bản mới nhất khi publish; AI hỗ trợ, lỗi thì admin kiểm thủ công; từ chối ghi lý do; report do admin xử lý | Contract đúng nội dung mới nhất khi duyệt/lưu, bản công khai/gỡ link, lịch sử quyết định và quyền |
| F40 — Monitoring | Dashboard/thông báo sự cố, retry job lỗi optional; evaluation chỉ cho đội phát triển/testing, không trên Admin sản phẩm | Nguồn số liệu, trạng thái chưa có dữ liệu/lỗi, ngưỡng/chống lặp, phạm vi retry/quyền; đồng bộ mock cũ |
| X04 — Xác thực liên service | Theo HLD: core kiểm quyền, AI nhận token nội bộ/audience riêng, không đọc PostgreSQL/gọi ngược nghiệp vụ; job qua RabbitMQ | Contract claims/scope, luồng lỗi/hết hạn, đồng bộ/job và kiểm chứng triển khai |

## 9. Hạng mục tách riêng: nghiên cứu quota, tiền, token và API

Nguyên yêu cầu làm thành task khác sau, chưa có mã Jira, chưa tạo task ngoài repo. Không tự gán phần này sang SCRUM-318 hoặc coi nghiên cứu đã hoàn tất.

- Điểm đã chốt làm đầu vào: quota AI theo người dùng; workspace có hướng giới hạn số thành viên (seats) riêng, chưa có mức giới hạn/gói cụ thể.
- Cần nghiên cứu/chốt: đơn vị đo usage và liên hệ token/chi phí API; quota miễn phí và BYOK; kỳ reset/cộng dồn; mức giới hạn, seats và gói nếu cần; tính usage theo tác vụ/chat/job và xử lý lỗi/retry; hành vi khi hết hạn mức, gồm Q35 chưa có câu trả lời.
- Kết quả cần có cho task sau: phương án có nguồn và giả định chi phí rõ ràng, chính sách đã được người phụ trách duyệt, ví dụ tính usage/hạn mức và phụ thuộc schema/API. Chưa chọn provider/gói trả phí hay số tiền cụ thể trong SCRUM-317.
- F38 về khóa/xóa mềm tài khoản, workspace không bị khóa kèm và lý do/audit đã được phỏng vấn trong SCRUM-317; tích hợp auth/workspace và kiểm chứng còn mở. Quota chi tiết tách việc và chưa được kiểm chứng, không đánh dấu toàn bộ F38 đã triển khai xong.
