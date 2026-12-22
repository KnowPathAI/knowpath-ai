# Làm việc với AI trong nhóm

| Thông tin | Nội dung |
|---|---|
| Task | [KPA S09: AI agent] https://bro73.atlassian.net/browse/SCRUM-303 |
| Người làm docs | Từ Phúc Nguyên |
| Người review | Phạm Đăng Khoa, Nguyễn Hữu Minh Tuấn |
| Version hiện tại | 1.2 |

| Version | Ngày | Người làm docs | Thay đổi |
|---|---|---|---|
| 1.0 | 2026-12-18 | Từ Phúc Nguyên | Bản đầu |
| 1.1 | 2026-12-21 | Từ Phúc Nguyên | Sửa theo review PR #34: hướng dẫn nối Jira và `gh`, hook chặn thêm file cấu hình, agent hỏi xác nhận trước khi push |
| 1.2 | 2026-12-21 | Từ Phúc Nguyên | Sửa theo review PR #34 (Khoa): hook chuẩn hóa đường dẫn, tiêu chí nghiệm thu kiểm hành vi, không sửa yêu cầu cho khớp code, quy trình gọn cho task nhỏ |

File này dành cho mọi thành viên, kể cả người mới dùng AI trong repo này. Agent (Claude Code, Codex…) đọc bản rút gọn ở
[`AGENTS.md`](../../AGENTS.md) ở thư mục gốc. Hai file phải khớp nhau: sửa một file thì xem file kia.

## 1. Nguyên tắc

| Nguyên tắc | Ý nghĩa |
|---|---|
| Repo là nguồn sự thật | Điều quan trọng phải nằm trong file của repo, không để chỉ trong cuộc chat. Cuộc chat mất thì thông tin mất |
| Người quyết định, agent làm | Người chốt spec, kiểm tra kết quả và quyết định khi nào commit, mở PR, chuyển In Review. Agent hỏi, làm, kiểm tra và báo cáo trung thực |
| Báo cáo trung thực | "Xong" nghĩa là nói được cái gì đã chạy, cái gì chưa chạy, cái gì chưa kiểm chứng được. CI xanh không tự là bằng chứng đúng ý |
| Gặp chỗ chưa rõ thì dừng và hỏi | Agent không tự bịa chính sách hay chọn hướng thay người |

## 2. Một task đi qua những bước nào

| Bước | Ai làm | Việc |
|---|---|---|
| 1. Nhận task | Người | PM tách việc lớn thành task nhỏ trên Jira. Người nhận task chuyển In Progress và tự là chủ spec của task đó |
| 2. Hỏi để chốt spec | Người và agent | Dùng skill `spec-interview` (mục 5). Kết quả ghi vào file spec của task |
| 3. Làm và kiểm tra | Agent | Viết code, test, chạy compile và kiểm tra của đúng service. Người nhắc thêm bằng prompt khi cần chỉnh |
| 4. Tự báo xong | Agent | Báo ba nhóm: đúng spec, lệch spec, chưa kiểm chứng (mục 7). Rồi chờ người kiểm tra |
| 5. Kiểm tra và lặp | Người | Xem lại có đúng ý chưa, prompt tiếp nếu cần. Lặp bước 3 đến 5 đến khi hài lòng |
| 6. Xác nhận xong | Người | Nói "xong" với agent. Từ đây agent làm bước 7 |
| 7. Đẩy lên | Agent | Commit, push, mở PR vào `dev`, ghi PR và bằng chứng vào Jira, chuyển In Review (mục 8) |
| 8. Review | Reviewer | Góp ý business và kỹ thuật, đối chiếu với spec. Sửa rồi lặp bước 3 đến 5. Reviewer approve, người làm merge theo [working-rules.md](working-rules.md) mục 5.5 |
| 9. Done | Theo [working-rules.md](working-rules.md) mục 5.6 | Task chuyển Done sau khi được duyệt |

**Task nhỏ, phạm vi rõ** (sửa lỗi, chỉnh UI) dùng quy trình gọn: mô tả yêu cầu trong chat, làm, chạy kiểm tra liên quan, báo kết quả theo mục 7; không cần spec. Thay đổi phân quyền, dữ liệu hoặc kiến trúc vẫn phải làm rõ yêu cầu trước (và có spec nếu ảnh hưởng lâu dài) dù chỉ vài dòng code. Nếu bạn đã nêu rõ mục tiêu hoặc mức độ hỏi/review thì agent dùng luôn, không hỏi lại menu.

## 3. Bắt đầu lần đầu

1. Cài Claude Code (hoặc Codex) và clone repo như trong [README](../../README.md).
2. Mở Claude Code ở thư mục gốc của repo. Lần đầu nó hỏi có tin tưởng thư mục này không: chọn đồng ý, vì repo có cấu hình hook trong `.claude/settings.json`.
3. Claude Code đọc `CLAUDE.md`, file này nạp `AGENTS.md`. Skill của nhóm có bản gốc ở `.agents/skills/` và bản trỏ ở `.claude/skills/`, gọi bằng `/tên-skill`.
4. Ghi chú riêng của bạn (không chia sẻ) để trong `CLAUDE.local.md`, cấu hình riêng để trong `.claude/settings.local.json`. Cả hai đã bị `.gitignore`.
5. Đăng nhập GitHub CLI để agent mở PR: `gh auth login`, rồi kiểm tra bằng `gh auth status`. Tài khoản phải có quyền ghi vào repo.
6. Nối agent với Jira để nó ghi Evidence và chuyển In Review: kết nối connector Atlassian (Claude Code: gõ `/mcp`, chọn Atlassian và đăng nhập; Codex: thêm Atlassian MCP server trong cấu hình), dùng tài khoản đã vào site `bro73.atlassian.net`. Thử bằng câu "đọc task SCRUM-303 trên Jira". Chưa nối thì agent vẫn làm được bước 1 đến 6 của mục 2; đến bước 7 bạn tự ghi Evidence và chuyển trạng thái trên Jira.
7. Mở đầu mỗi phiên, nói rõ bạn đang làm task nào (mã Jira và tên module). Agent không tự đoán.

Sửa hook thì chạy `node --test scripts/claude-hooks.test.mjs` (chưa có trong CI). Hook hiện có một việc: chặn agent sửa file `.env` và các file khóa (`.pem`, `.key`), không phân biệt hoa thường. Hook cũng chặn agent sửa chính nó và cấu hình của nó (`scripts/claude-hooks.mjs`, `.claude/settings.json`, `.claude/settings.local.json`), để agent không tự tắt được hook; muốn đổi các file này thì bạn sửa tay. Đầu vào hook không đọc được (JSON hỏng) thì hook báo lỗi và chặn, không cho qua. Hook chỉ nhìn được lệnh sửa file của agent, không bắt được lệnh shell ghi đè file, nên đừng coi nó là lớp bảo vệ duy nhất.

## 4. Spec của task và tài liệu module

Mỗi module có một thư mục `docs/specs/<module>/`. Danh sách module và chủ module ở
[module-owners.md](module-owners.md). Trong thư mục có hai loại file:

| File | Nội dung | Sống bao lâu |
|---|---|---|
| `README.md` (module doc) | Mục đích và ranh giới, quyết định quan trọng, quy tắc bất biến, giao diện, đề xuất chưa chốt, nhật ký thay đổi | Lâu dài, sửa dần |
| `<jira-key>-<slug>.md` (spec task) | Mục tiêu, phạm vi, yêu cầu đã chốt, quyết định kỹ thuật, câu hỏi còn mở, tiêu chí hoàn thành | Theo task, giữ lại sau khi xong |

Quy tắc:

- **Đầu task:** spec có mục "Tham chiếu" trỏ tới module doc, tài liệu chung (`hld.md`, và `db/`, `lld/` khi có) và chỗ đã bàn ngoài repo (comment PR, Jira, Discord, Drive). Agent đọc module doc và spec hiện tại trước khi hỏi.
- **Trong task:** khi yêu cầu **thật sự** đổi (người phụ trách quyết định), **sửa thẳng spec, thay nội dung cũ**, không ghi lịch sử trong spec (lịch sử đã có trong Git). Code thiếu hoặc khác spec thì không phải lý do sửa spec: agent báo chỗ lệch, người phụ trách chọn sửa code hay đổi yêu cầu; agent không tự bỏ hay giảm tiêu chí nghiệm thu cho khớp code (chưa làm kiểm tra quyền thì báo chưa đạt, không xóa tiêu chí kiểm tra quyền).
- **Jira, spec và module doc mâu thuẫn nhau:** agent nêu rõ chỗ mâu thuẫn để người phụ trách chốt, rồi mới đồng bộ các tài liệu liên quan.
- **Spec cũ:** agent đọc module doc và spec hiện tại trước, chỉ đọc spec cũ khi liên quan; yêu cầu lịch sử đã bị thay thế không phải luật hiện hành.
- **Cuối task:** phần lâu dài trong spec được tóm tắt vào `README.md` của module trong **cùng PR**, kèm một dòng nhật ký (ngày, task, đổi gì). Reviewer xem cả hai trong diff.
- **Task chạm nhiều module:** spec nằm ở module sở hữu thứ chính, các module khác chỉ link tới.
- **Chuyện bàn ở ngoài repo** (họp, Discord, comment) mà ảnh hưởng nhiều task: người chốt, hoặc người đầu tiên đụng tới, ghi vào module doc liên quan. Chưa chốt thì ghi dạng "Đề xuất, chưa chốt".
- **Mẫu:** [template-module.md](../specs/template-module.md) và [template-task-spec.md](../specs/template-task-spec.md). Tạo thư mục module khi task đầu tiên đụng tới, không tạo trước.
- Work doc của task ([work-doc-guide.md](work-doc-guide.md)) gọn: link tới spec, báo kết quả và việc còn mở. Không chép quyết định hay kết quả kiểm tra, không ghi link PR.

**Tiêu chí hoàn thành** trong spec viết theo khuôn *Khi [tình huống] thì [kết quả], kiểm bằng [test / lệnh / bước thử tay]*.
Dòng nào không kiểm được thì ghi rõ "không kiểm chứng được" kèm lý do. Task đổi hành vi thì cân nhắc bốn nhóm (chỉ viết nhóm liên quan): luồng thành công, đầu vào không hợp lệ, quyền truy cập và phạm vi dữ liệu, ảnh hưởng tới hành vi cũ. Sửa flashcard phải kiểm cả "chủ sở hữu sửa được" lẫn "người khác không sửa được", không chỉ "API trả 200". Reviewer đối chiếu test với các tiêu chí này. Ví dụ:
*Khi chạy với provider `mock` mà không có mạng thì `chat` trả kết quả cố định, kiểm bằng `pytest tests/llm_gateway/test_mock.py`*.

## 5. Hỏi trước khi code: skill `spec-interview`

Gõ `/spec-interview` ở đầu task. Skill luôn hỏi trước bạn có muốn được hỏi không, rồi chọn kiểu:

| Kiểu | Hỏi về |
|---|---|
| 🙅 Không cần hỏi | Bạn đã có spec; agent đọc lại cho bạn xác nhận rồi mới code |
| 🧭 Ngữ cảnh chung | Mục tiêu, ai dùng, nằm ở đâu trong hệ thống, phụ thuộc gì. Agent tự đọc repo trước để khỏi hỏi điều tra được |
| 💼 Business | Tình huống người dùng, luật nghiệp vụ, trường hợp biên, quyền hạn |
| 🛠️ Kỹ thuật | Lựa chọn thiết kế, giao diện, dữ liệu, lỗi, test |
| 🔬 Chuyên sâu | Lần lượt cả ba kiểu trên |

Mỗi vòng có 3 đến 6 câu đánh số (❓ câu hỏi, ➡️ đề xuất trả lời), mỗi câu kèm ví dụ để bạn chỉ cần gật hoặc sửa. Skill luôn hỏi thêm một
câu: còn chỗ nào ngoài repo đã bàn về việc này chưa (dán link hoặc nội dung). Task nhỏ hỏi tối đa 3 vòng, phần còn lơ lửng ghi vào
"Câu hỏi còn mở" của spec. Agent ghi kết quả vào spec ngay trong lúc hỏi, đọc lại cho bạn xác nhận, và chưa code khi bạn chưa đồng ý.

## 6. Khi nào agent phải dừng và hỏi

| Tình huống | Ví dụ |
|---|---|
| Quyền hạn, vai trò chưa rõ | "VIEWER có được tạo quiz không?" |
| Cần thêm thư viện mới | "Thêm `litellm` để gọi nhiều provider thay vì tự viết adapter" |
| Business chưa rõ | "Provider mặc định của LLM gateway là Ollama hay một API miễn phí?" |
| Sắp xóa tài liệu quan trọng | "Xóa `docs/hld.md` vì trùng nội dung" |

Agent ghi câu hỏi vào mục "Câu hỏi còn mở" của spec và hỏi bạn ngay; bốn tình huống trên phải trả lời xong mới code. Câu nhẹ hơn có thể còn lại nếu ghi người cần trả lời và nhắc ở mục Verification của PR. Giá trị mặc định cấu hình được không phải là quyết định.
Các thay đổi khác (thêm cột, đổi mã lỗi…) không bắt buộc dừng, nhưng nếu thấy rủi ro thì agent vẫn nên nói.

## 7. Làm xong thì agent báo gì

Agent tự báo, không chờ bạn gõ lệnh, theo ba nhóm:

| Nhóm | Nội dung |
|---|---|
| Đúng spec | Từng tiêu chí đã kiểm chứng, kèm lệnh hoặc test đã chạy và kết quả |
| Lệch spec | Code làm thừa hoặc thiếu so với spec. Bạn chọn sửa code hay sửa spec; agent không tự sửa spec cho khớp code |
| Chưa kiểm chứng | Cái chưa chạy hoặc không kiểm chứng được, và lý do |

Đây là chỗ bắt các yêu cầu bạn đã đổi bằng prompt nhanh mà chưa ghi vào spec. Bạn kiểm tra rồi prompt tiếp hoặc nói "xong".
Ba nhóm này được dán vào mục Verification của PR.

## 8. Commit, PR, Jira và review

Agent chỉ commit, push, mở PR hoặc đổi Jira khi bạn nói. Vì các bước này hướng ra ngoài và khó hoàn tác (bot Discord báo Reviewer, Jira đổi trạng thái), nghe bạn nói "xong" thì agent hỏi lại đúng một câu: "Bạn xác nhận push, mở PR và chuyển In Review chứ?" và chỉ làm khi bạn trả lời có. Câu như "xong rồi, giờ sửa tiếp test" không phải lệnh. Sau khi bạn xác nhận, agent làm lần lượt:

1. Soạn work doc `docs/work/<jira-key>-<slug>.md` từ spec và kết quả đã chạy (link spec, kết quả, việc còn mở), bạn đọc lại. Work doc nằm trong cùng PR nên chưa cần số PR.
2. Commit nhỏ, mỗi commit một scope, đúng dạng `type(scope): description`, `Refs: SCRUM-XXX` ở body, không có dòng ghi AI.
3. Push và mở PR vào `dev`, điền đủ mọi mục của [PR template](../../.github/PULL_REQUEST_TEMPLATE.md), gán Reviewer theo field Reviewer trên Jira.
4. Ghi vào field **Evidence** trên Jira: link PR (PR đã chứa tài liệu và kết quả kiểm tra).
5. Chuyển task sang **In Review** (Jira chặn nếu thiếu Evidence hoặc Reviewer, xem [working-rules.md](working-rules.md) mục 5.2).

Agent không chuyển task sang Done và không merge. Khi reviewer Request changes, người làm chuyển task về In Progress, sửa xong chuyển lại In Review ([working-rules.md](working-rules.md) mục 5.4); agent làm các bước này khi người làm bảo, cập nhật spec nếu góp ý đổi yêu cầu, và không tự resolve comment của reviewer. Task cần nhiều PR thì tách subtask trên Jira, mỗi subtask một lượt "xong" như trên ([working-rules.md](working-rules.md) mục 5.5). Khi reviewer góp ý, chỉ sửa đúng các điểm được nêu; muốn đổi rộng hơn thì hỏi hoặc
tách PR. Reviewer đối chiếu PR với spec và module doc, có thể gõ `/review-task` để agent chạy các kiểm tra chuẩn (CI, PR còn mới so với `dev`, mẫu PR, spec, secret), soạn nhận xét và đề xuất kết luận. Agent chỉ đăng Approve hoặc Request changes khi **người** review nói; Agent không đổi Jira; Done theo [working-rules.md](working-rules.md) mục 5.6 (người làm chuyển sau khi merge, Reviewer chuyển với task không có PR).
Khi review nên để ý thêm: test có kiểm hành vi thật không, có file hay thư viện lạ ngoài spec không.

## 9. Luật cứng

| Luật | Ghi chú |
|---|---|
| Commit đúng `type(scope): description`, mỗi commit một scope | [coding-rules.md](coding-rules.md) mục 2 |
| Không ghi dòng AI trong commit, PR, comment review | Việc dùng AI khai báo ở mục "AI assistance" của PR template |
| Chỉ sửa `.env.example`, không sửa `.env` hay file khóa | Hook chặn việc sửa |
| Không commit hay push secret và thứ liên quan bảo mật | Quét secret trong CI sẽ là lớp kiểm thứ hai khi SCRUM-300 merge |
| Không sửa migration đã merge, chỉ thêm mới | [coding-rules.md](coding-rules.md) mục 3.9 |
| `services/ai` không nối PostgreSQL, không gọi ngược `core` | [coding-rules.md](coding-rules.md) mục 4.2 |
| Không force-push `dev`, `main`, nhánh làm việc chung; không `--no-verify` | |

**Lộ secret:** báo ngay trong nhóm, đổi secret đó, rồi mới dọn lịch sử. Xóa commit không đủ vì secret có thể đã bị sao chép.

## 10. Giữ hướng dẫn này đúng

- Agent sai lặp lại một việc lần thứ hai thì thêm **một dòng** luật vào `AGENTS.md` qua PR.
- Sửa `AGENTS.md` hay file này đi qua PR bình thường, một reviewer bất kỳ là đủ. Riêng luật không ghi AI và luật bảo mật thì Nguyên xem.
- Ghi cách nhóm làm thật, không ghi cách mong muốn. Luật nào không còn đúng thì xóa.

## 11. Việc còn mở

| Mục | Trạng thái |
|---|---|
| Ví dụ trọn một task (từ hỏi spec đến In Review) | Bổ sung sau khi chạy thử trên SCRUM-304 |
| Lệnh `/pre-pr`, `/review-draft` | Chưa làm; hiện agent tự báo xong theo mục 7 |
| Quyền hạn và bảo mật chi tiết (danh sách lệnh được phép, chặn nội dung token) | Để sau |
