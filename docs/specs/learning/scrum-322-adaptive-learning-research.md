# SCRUM-322 — Nghiên cứu học thích ứng, FSRS, Feynman và hồ sơ người học

| Thông tin | Nội dung |
|---|---|
| Task | [SCRUM-322](https://bro73.atlassian.net/browse/SCRUM-322) |
| Module | Learning, phối hợp Learner Memory và Notification |
| Người làm | Khoa |
| Reviewer | Tuấn |
| Trạng thái | Khoa đã xác nhận spec, chờ kiểm tra bản bàn giao |
| Hạn gửi review | 30/12/2026 |

## 1. Mục tiêu

Giải thích và đề xuất cách KnowPath đi từ một lượt học đến bằng chứng trong hồ sơ, mức thành thạo, gợi ý học tiếp và nhắc ôn. Dùng một ca thủ công để reviewer kiểm tra đường đi của dữ liệu và lý do chọn quy tắc.

## 2. Tham chiếu

- [Learning](README.md), [HLD](../../hld.md) và [thiết kế CSDL](../../db/design.md) xác định ranh giới module và dữ liệu hiện có.
- [SCRUM-321](https://bro73.atlassian.net/browse/SCRUM-321) cung cấp luồng và dữ liệu phần A đã merge vào `dev` qua [PR #55](https://github.com/KnowPathAI/knowpath-ai/pull/55). Phần B ghi đầu vào đủ để đọc và tính lại độc lập.
- [Nghiên cứu SCRUM-306](../../research/memory-feynman.md), [các phương án đã đề xuất](../../research/memory-feynman-decisions.md), [mẫu Sprint 1](../../research/sprint-1/00-mau.md) và [tài liệu của Khoa](../../research/sprint-1/04-khoa.md).
- **Lịch ôn.** [Awesome FSRS](https://github.com/open-spaced-repetition/awesome-fsrs) làm mục lục tìm nguồn. Dùng [đặc tả FSRS](https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm), [SM-2 gốc](https://www.supermemo.com/en/blog/application-of-a-computer-to-improve-the-results-obtained-in-working-with-the-supermemo-method), [tài liệu Anki](https://docs.ankiweb.net/manual/deck-options#fsrs) và [SRS Benchmark](https://github.com/open-spaced-repetition/srs-benchmark) để giải thích cơ chế, cách bắt đầu khi ít dữ liệu và cách đánh giá dự báo.
- **Sinh bài tập.** [Tài liệu NotebookLM của Google](https://blog.google/innovation-and-ai/models-and-research/google-labs/notebooklm-student-features/) và [DeepTutor](https://deeptutor.info/explore/practice/) minh họa sinh bài tập từ nguồn, giải thích và luyện lại. [Tổng quan sinh câu hỏi](https://link.springer.com/article/10.1007/s40593-019-00186-y) và [nghiên cứu về phương án nhiễu](https://aclanthology.org/2024.emnlp-main.799/) hỗ trợ chọn tiêu chí kiểm tra câu hỏi.
- **Feynman.** [Chi và cộng sự](https://onlinelibrary.wiley.com/doi/10.1207/s15516709cog1803_3) cung cấp bằng chứng về tự giải thích. [14c4/feynman](https://github.com/14c4/feynman) minh họa kiểm tra trước, giải thích và hỏi lại bằng câu mới. [feynomenon-lite](https://github.com/rayyanaamir22/feynomenon-lite) minh họa vai người học đặt câu hỏi. [RUBRA](https://ieeexplore.ieee.org/document/11189329/) là tham chiếu cho phương án chấm câu trả lời ngắn theo tiêu chí và ngữ cảnh.
- **Hồ sơ.** [Đối chiếu mã WeKnora trong SCRUM-306](../../research/memory-feynman.md) và [DeepTutor](https://github.com/HKUDS/DeepTutor) minh họa cách truy về nguồn của nhận định. SCRUM-306 đối chiếu các ý này với sự kiện học, nhận định và hồ sơ của KnowPath.
- **Ghi nhớ.** [Roediger và Karpicke](https://psychnet.wustl.edu/memory/wp-content/uploads/2018/04/Roediger-Karpicke-2006_PsychSci.pdf) và [Cepeda và cộng sự](https://wixtedlab.ucsd.edu/publications/wixted/Cepeda_et_al_%282006%29.pdf) hỗ trợ thiết kế kiểm tra nhớ lại sau một khoảng thời gian.

### Nguồn đối chiếu bổ sung

| Câu hỏi nghiên cứu | Nguồn ưu tiên | Áp dụng vào ca Lan |
|---|---|---|
| Vì sao yêu cầu người học tự giải thích và hỏi lại? | [Bisra và cộng sự, bản PDF](https://gwern.net/doc/psychology/spaced-repetition/2018-bisra.pdf), [Kobayashi](https://doi.org/10.1111/jpr.12221), [TeachYou](https://hcirxiv.org/2025.chi.559/), [University of York](https://subjectguides.york.ac.uk/study-revision/feynman-technique) | Đặt câu hỏi bổ sung vào ý còn thiếu. Đánh giá rubric bằng đối chiếu người chấm riêng với việc quan sát hiệu quả học. Repo demo như [Cogniloop](https://github.com/vaibhav4046/cogniloop) và [Feiman EverMemOS](https://github.com/AI-J-IN/feiman_evermemos) minh họa cách hỏi gợi mở và phản hồi. |
| Làm sao tính lại lịch và giải thích giới hạn? | [Đặc tả OSR](https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm), [py-fsrs](https://github.com/open-spaced-repetition/py-fsrs), [SM-2 gốc](https://www.supermemo.com/en/blog/application-of-a-computer-to-improve-the-results-obtained-in-working-with-the-supermemo-method), [SSP-MMC](https://github.com/maimemo/SSP-MMC) và [SSP-MMC-Plus](https://github.com/maimemo/SSP-MMC-Plus) | Phân biệt dự báo khả năng nhớ, khoảng ôn theo mô hình và hạn ôn do chính sách scheduler đặt. Dùng [SRS Benchmark](https://github.com/open-spaced-repetition/srs-benchmark) và các bộ lịch sử Anki để tham khảo cách chia dữ liệu theo thời gian. Dùng [java-fsrs](https://github.com/open-spaced-repetition/java-fsrs) và [rs-fsrs-java](https://github.com/open-spaced-repetition/rs-fsrs-java) làm tham chiếu tích hợp sau này. |
| Mức thành thạo và gợi ý học dùng tín hiệu nào? | [Corbett và Anderson](https://doi.org/10.1007/BF01099821), [OATutor](https://hcirxiv.org/2023.chi.877/), [tổng quan Knowledge Tracing](https://arxiv.org/abs/2201.06953) và [Deep Knowledge Tracing](https://arxiv.org/abs/1506.05908) | So sánh baseline từ Quiz gần đây với mô hình theo kỹ năng. OATutor là ví dụ ứng dụng BKT. Đánh giá mô hình phức tạp khi có lịch sử trả lời và nhãn kỹ năng phù hợp. |
| Nhận định trong hồ sơ truy về đâu? | [WeKnora qua SCRUM-306](../../research/memory-feynman.md#2-weknora-l%C3%A0m-memory-nh%C6%B0-th%E1%BA%BF-n%C3%A0o), [DeepTutor](https://arxiv.org/abs/2604.26962), [LOOM](https://arxiv.org/abs/2511.21037), [TASA](https://arxiv.org/abs/2511.15163), [Spring AI Chat Memory](https://docs.spring.io/spring-ai/reference/memory/index.html) và [xAPI](https://github.com/adlnet/xAPI-Spec) | Dùng sự kiện có cấu trúc và truy vết được cho ca Lan. LOOM và TASA gợi ý hướng cá nhân hóa để nghiên cứu sau. Spring AI Chat Memory là tham chiếu về ngữ cảnh hội thoại. xAPI gợi ý cách biểu diễn sự kiện, không đặt yêu cầu tích hợp cho task. |

## 3. Phạm vi

- Bàn giao Markdown ở phần B và minh chứng tương ứng trong `docs/research/sprint-1/04-khoa.md`.
- Bao phủ tạo câu hỏi, rubric Feynman, hồ sơ và mức thành thạo, gợi ý bước tiếp theo, lịch ôn, nhắc ôn và cách đánh giá.
- Thực hiện mô phỏng thủ công. Phạm vi triển khai code, prototype, benchmark thực tế và bản Word nằm ngoài yêu cầu Jira.
- Tham khảo tài liệu công khai của NotebookLM theo xác nhận của Khoa.

## 4. Yêu cầu đã chốt

- Mỗi quyết định chính so sánh ít nhất hai phương án trên cùng tiêu chí, giải thích nguyên lý, lựa chọn, giới hạn và phương án dự phòng.
- Bài mô phỏng dùng một người học giả định, một câu Quiz và một Flashcard. Ghi trước và sau từng lượt, nêu quy tắc hoặc phép tính, rồi đổi một đáp án đúng thành sai để đối chiếu.
- Các nhận định quan trọng có nguồn chính thức hoặc bài báo. Tài liệu nêu cách tích hợp, dữ liệu cần thu và chỉ số đánh giá. Kết quả giả định có nhãn mô phỏng.
- Chuẩn bị ba câu hỏi bảo vệ. Mỗi phần trình bày, mô phỏng và phản biện có năm phút. Ghi câu hỏi thực tế, câu trả lời, nhận xét và điểm. Mức đạt là từ 80/100 và giải thích được nguyên lý cốt lõi. Từ 65 đến 79 điểm cần bổ sung và giải trình lại. Dưới 65 điểm cần nghiên cứu lại.
- Dùng Lan và `sql-join@7` từ phần A làm ca xuyên suốt. Một Quiz và một Flashcard là hai lượt bắt buộc. Có thể minh họa rubric Feynman bằng cùng chủ đề.
- FSRS là phần tính mẫu chính. Tính thêm SM-2 từ cùng lịch sử và lượt ôn, ghi phiên bản, tham số, cách quy đổi rating và quy tắc làm tròn để Tuấn tính lại được.
- Khoa xác nhận hiện chưa có quyết định bổ sung ngoài những tài liệu đã đối chiếu.
- Quiz hỏi cách liệt kê cả khách hàng chưa có đơn. Ca đối chứng đổi từ `LEFT JOIN` sang `INNER JOIN` và giữ cùng thời điểm, trạng thái ban đầu và rating Flashcard.
- Mức thành thạo theo trang lấy trung bình tối đa năm lượt Quiz hợp lệ gần nhất, mỗi lượt đóng góp một điểm cho trang bằng trung bình các câu đã chấm thuộc trang đó. Đếm các lượt đóng góp từ `quiz_attempts` nối với `quiz_answers` và `quiz_questions`. Trong ca giả định, bước sau có thể mở ở ngưỡng 70/100 khi bước trước đã hoàn thành và Lan còn quyền đọc. Dưới ngưỡng thì gợi ý ôn khái niệm liên quan.
- Rubric Feynman kiểm ba ý: giữ mọi dòng bên trái, ghép các dòng khớp, điền `NULL` cho cột phía phải khi không khớp. Ghi từng ý đúng, thiếu hoặc sai theo revision và đặt câu hỏi gợi mở vào ý còn thiếu. Một lượt đã chấm là bằng chứng. Hai lượt liên tiếp có cùng loại lỗi trên cùng tiêu chí mới tạo nhận định theo ca nghiên cứu. Baseline mastery lấy điểm Quiz.
- Mô phỏng gửi một nhắc in-app khi đến hạn cho mỗi người, workspace, thẻ và hạn ôn. Theo phần A, Minh xác nhận dùng `card_id`, `original_due_at` và chỉ mục duy nhất theo `(user_id, workspace_id, card_id, original_due_at)` áp dụng cho `REVIEW_DUE`. Các cột và chỉ mục thuộc migration mới ở Core. [Xác nhận của Minh](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10220)
- Kế hoạch đánh giá đề xuất đo nhớ lại trước khi hiện đáp án tại mốc 7 và 30 ngày cùng số lượt ôn. Đánh giá độ khớp xác suất của FSRS trên dữ liệu theo thời gian riêng với kết quả ghi nhớ.
- Mốc 08:10 ở phần A là dữ liệu giả định do Khoa chọn để mô tả đường đi của dữ liệu. Phần B giải thích hạn tính theo mô hình và hạn khi áp dụng một bước ôn lại tùy cấu hình.
- Tính tay với FSRS-6, bộ tham số OSR và mục tiêu nhớ lại 90%. Bảng nêu cả hạn theo khoảng dài đã làm tròn và hạn khi minh họa bước ôn lại 10 phút.
- Nếu câu Quiz thiếu căn cứ hoặc có hai đáp án hợp lý, loại hoặc sinh lại. Nếu chưa đủ căn cứ để chấm một tiêu chí Feynman, giữ nội dung đã nộp, ghi chưa chấm được và chưa dùng kết quả chưa xác nhận làm nhận định.
- Dùng người chấm làm mốc theo từng nhãn rubric. Rà câu Quiz theo đáp án duy nhất và nguồn hỗ trợ. Đánh giá dự báo FSRS trên lịch sử tách theo thời gian, riêng với tỷ lệ nhớ lại sau 7 và 30 ngày.
- VIEWER được tạo và làm Quiz cá nhân, ôn Flashcard cá nhân và thực hiện Feynman cá nhân trên trang Wiki có quyền đọc. PR #55 ghi xác nhận về Quiz, Khoa xác nhận thêm quyền dùng Flashcard và Feynman trong vòng sửa SCRUM-322. Qua Learning, chỉ chủ hồ sơ còn là thành viên workspace được xem và sửa hồ sơ. OWNER và ADMIN không được xem hồ sơ người khác qua API này. Khi bị gỡ khỏi workspace, Learning từ chối truy cập từ yêu cầu tiếp theo. [Xác nhận của Tuấn về Quiz và hồ sơ](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10219)
- Tuấn xác nhận xóa mềm tài khoản bằng `users.status = 'DELETED'`. Nếu người dùng là chủ workspace, chuyển quyền sở hữu cho thành viên khác trước khi xóa mềm. Nếu không có thành viên khác, lưu trữ hoặc xóa workspace trước. [Xác nhận của Tuấn](https://github.com/KnowPathAI/knowpath-ai/pull/53#issuecomment-8211112530)

## 5. Quyết định kỹ thuật

| Quyết định hoặc đề xuất | Lý do | Phương án khác | Lâu dài? |
|---|---|---|---|
| Dùng FSRS làm phương án chính theo HLD | HLD giao Core quản lý lịch FSRS và V4 có trường độ khó, độ bền trí nhớ và hạn ôn | SM-2 làm mốc so sánh | Đã có trong HLD |
| Dùng FSRS-6 và SM-2 gốc trong phép tính tay | Công thức và bộ tham số công khai giúp tính lại cùng lịch sử ôn | Dùng kết quả của trình mô phỏng với cấu hình được ghi lại | Minh họa cho SCRUM-322 |
| Chấm theo rubric và truy nhận định về bằng chứng | Lan biết chính xác ý còn thiếu, và có thể xem lượt học làm căn cứ | Nhận xét tự do và tạo nhận định sau một lượt | Đề xuất nghiên cứu. Chi tiết triển khai thuộc LLD. |
| Dùng cột định danh và chỉ mục duy nhất riêng cho nhắc ôn. Đề xuất cùng cách lưu cho kết quả job và lời mời trong app | Giữ đúng bộ trường nhận diện của từng loại và phù hợp với phương án Minh xác nhận cho `REVIEW_DUE` | Lưu riêng khóa nhắc nếu cần xóa thông báo trước khi kỳ ôn kết thúc | Nhắc ôn đã xác nhận ở phần A. Job và lời mời thuộc LLD. |

### Nháp tính lịch cho ca giả định

Dùng mốc lượt ôn 08:00 ngày 28/12 từ phần A. Giả sử thẻ bắt đầu bằng lượt `Good` lúc 08:00 ngày 27/12/2026. Lúc 08:00 ngày 28/12, Lan tự ôn trước hạn FSRS và chọn `Again`. Tất cả thời điểm theo giờ Việt Nam. FSRS-6 có 21 tham số công khai và dùng hai trường trạng thái chính đã có trong schema. Đây là phiên bản đề xuất cho phép tính tay.

- **FSRS-6 với bộ tham số mặc định của OSR.** Chọn mục tiêu nhớ lại 90%, làm tròn khoảng ôn dài đến ngày gần nhất, tối thiểu một ngày, tắt ngẫu nhiên và không dùng bước học ban đầu cho thẻ mới trong phép tính. Lượt `Good` khởi tạo độ bền 2,3065 ngày và độ khó khoảng 2,1181. Khoảng ôn lý thuyết là 2,3065 ngày ở mức 90%, cho hạn 08:00 ngày 29/12 sau làm tròn. Lúc ôn sớm sau một ngày, xác suất nhớ dự báo khoảng 94,68%. Với `Again`, độ bền mới khoảng 0,5713 ngày và độ khó khoảng 7,3945. Nếu xếp trực tiếp theo khoảng ôn dài, sau làm tròn và áp cận là một ngày, tức 08:00 ngày 29/12. Nếu cấu hình bước ôn lại 10 phút để minh họa, hạn trước mắt trùng mốc giả định 08:10 ngày 28/12 của phần A. [Công thức FSRS-6](https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm#fsrs-6) · [Phương án tính và cấu hình của py-fsrs](https://github.com/open-spaced-repetition/py-fsrs)
- **SM-2 gốc.** Trong ca này, quy đổi `Good` thành 4 vì Lan nhớ đúng sau khi ngập ngừng, `Again` thành 1 vì Lan trả lời sai và nhận ra đáp án sau khi xem. Khởi tạo hệ số dễ 2,5. Các khoảng ôn đầu của chuỗi thành công là 1 ngày và 6 ngày. Sau đó, nhân khoảng trước với hệ số dễ và làm tròn lên. Lượt đầu cho hạn 08:00 ngày 28/12. Ở lượt tiếp theo, điểm 1 khởi động lại chuỗi và yêu cầu ôn lại trong ngày. SM-2 gốc không ấn định số phút cho lượt ôn ngay. Sau lượt ôn lại đạt yêu cầu, khoảng đầu của chuỗi mới là một ngày. [Tài liệu SM-2 gốc](https://www.supermemo.com/en/blog/application-of-a-computer-to-improve-the-results-obtained-in-working-with-the-supermemo-method)

Các số trên thuộc mô phỏng, chưa kiểm chứng thực nghiệm. Bảng thao tác, công thức và ca đối chứng nằm trong [minh chứng phần B](../../research/sprint-1/04-khoa.md#phần-b--mô-phỏng-thủ-công).

## 6. Câu hỏi còn mở

- **Scheduler (Khoa và Minh).** Chốt phiên bản FSRS, cấu hình học và ôn lại, phiên bản tham số dùng khi tích hợp, trước khi triển khai theo LLD.
- **Đầu ra AI và tham chiếu nguồn (Nguyên, Khoa, Minh, Hải Đăng).** Chốt hợp đồng đầu ra, lỗi chấm và trường nguồn bắt buộc của V4 trước khi triển khai theo LLD.
- **Thông báo job và lời mời (Khoa và Minh).** Chốt ở LLD việc mở rộng thiết kế cột và chỉ mục riêng sang kết quả job và lời mời trong app. Dùng bộ trường workspace, người nhận, job và lượt chạy của Minh làm cơ sở cho nhóm kết quả job. [PR #50](https://github.com/KnowPathAI/knowpath-ai/pull/50)
- **Dữ liệu học — đề xuất, chờ chốt ở X06 (Tuấn).** Hướng xem xét là giữ tiến độ cho trường hợp được mời lại và dọn dữ liệu học cá nhân khi tự xóa tài khoản. X06 quyết định phạm vi bản ghi, thời hạn lưu sau khi gỡ thành viên và thứ tự dọn bản ghi phụ thuộc, bằng chứng và dữ liệu dẫn xuất. Tuấn xác nhận trước khi triển khai dọn dữ liệu. [Nhận xét review](https://github.com/KnowPathAI/knowpath-ai/pull/53#issuecomment-8211112530)

## 7. Tiêu chí hoàn thành

- [x] Khi đọc phần B, từng quyết định chính có hai phương án trên cùng tiêu chí, nguyên lý, lý do, giới hạn và dự phòng, kiểm bằng bảng đối chiếu với Jira và mẫu Sprint 1.
- [x] Khi làm theo bảng mô phỏng, reviewer tính lại được trạng thái hồ sơ, mức thành thạo và lịch ôn trước và sau từng lượt, kiểm bằng ca gốc và ca đổi một đáp án đúng thành sai.
- [x] Khi đọc nhận định kỹ thuật và kế hoạch đo lường, reviewer truy được nguồn, dữ liệu, ranh giới tích hợp và chỉ số, kiểm bằng đối chiếu nguồn gốc, phần A, HLD và CSDL. Hiệu quả trên người học KnowPath chưa kiểm chứng được trước khi thu dữ liệu thực nghiệm.
- [ ] Khi gửi review, phần B và minh chứng có đủ nội dung theo Jira, kiểm bằng diff Markdown và checklist Evidence trong mẫu Sprint 1.
- [ ] Khi bảo vệ cuối sprint, biên bản có câu hỏi thực tế, câu trả lời, nhận xét, điểm và kết luận, kiểm bằng phiếu chấm của Tuấn. Kết quả chưa kiểm chứng được trước buổi bảo vệ.
