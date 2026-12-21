# Thư viện nguồn

Vào **Sources** trên thanh điều hướng. Trên tablet, mở nút **Sources** phía trên nội dung để chuyển giữa Library, Upload và Search.

## Mở và tạo thư mục

Tại `/sources`, mở **Course materials** rồi **Chapter 1**. Bấm từng phần của đường dẫn để quay lại cấp trên. **New folder** tạo và mở thư mục con. Tên dài tối đa 80 ký tự, không chứa dấu `/` và không trùng tên trong cùng thư mục cha khi bỏ qua hoa thường.

Chuyển giữa **List view** và **Grid view** bằng hai nút cạnh đường dẫn. Bấm đường dẫn ở cột **Folder** hoặc trên thẻ file để mở thư mục chứa file. Có thể thả file từ máy vào vùng nội dung của thư mục đang mở. File nhận tag đang lọc, mặc định là **Algorithms**. Sau khi nhận file, Library bỏ bộ lọc để hiện tiến độ.

## Từ file đến bản xem trước

1. Chọn **Upload files** để tải vào thư mục đang mở. Tại `/sources/upload`, bấm **Folder** để chọn đích khác trong cây thư mục. Có thể chọn thư mục cha rồi bấm **New folder** ngay trong hộp thoại. Bấm **Use folder** để xác nhận, sau đó chọn tag. **View library** mở đích vừa chọn.
2. Kéo thả hoặc chọn tối đa 10 file mỗi lượt, tối đa 50 MiB mỗi file. Hỗ trợ PDF, Markdown, TXT, MP3, MP4, JPG, JPEG và PNG. File rỗng, sai định dạng hoặc vượt giới hạn có thông báo lỗi. Các file hợp lệ vẫn được đưa vào hàng đợi.
3. Theo dõi từng file từ PENDING (đợi) sang PARSING (xử lý). Khi INDEXED, chọn **Preview**. Với FAILED, chọn **Retry** để xử lý lại. Có thể trở về Library khi hàng đợi đang chạy.
4. Đóng hộp thoại bằng **Close** hoặc Escape. Từ Library, bấm tên nguồn đã lập chỉ mục để xem lại. Chọn biểu tượng thùng rác rồi **Delete** để gỡ nguồn khỏi thư viện và kết quả tìm kiếm. **Cancel** trong hộp thoại giữ lại nguồn.

## Tra cứu

| Màn hình | Cách dùng |
|---|---|
| Library | Kết hợp tag và từ khóa với **This folder** (chỉ cấp hiện tại) hoặc **All folders** (toàn thư viện). **Clear filters** trở về nội dung thư mục đang mở. Dòng thất bại có nút thử lại. |
| Search | Tại `/sources/search`, gõ `binary search` để thấy cả tài liệu và trang wiki. Danh sách cập nhật theo từng ký tự, bỏ qua hoa thường và khoảng trắng ở hai đầu. Chọn kết quả để xem trích đoạn. |

## Phạm vi bản mẫu

Bản mẫu dùng [UI kit](design-system.md) và dữ liệu trong bộ nhớ. Ba màn hình dùng chung một tập mẫu, chưa phân tách theo bộ chọn workspace của app shell. Tải lại hoặc rời khu vực Sources sẽ đặt lại dữ liệu. Không gửi file lên server. Nội dung mẫu dùng trích đoạn có sẵn. Với file mới, TXT và Markdown đọc tối đa 64.000 byte đầu để xem và tìm kiếm. Ảnh, audio, video và PDF dùng trình xem của trình duyệt, có thể tải xuống nếu trình duyệt không hỗ trợ. Tìm file nhị phân theo tên và thông tin phân loại.

Để thử giao diện lỗi, thêm `?state=error` vào từng route và chọn **Try again**. Tại `/sources/upload?state=fail-upload`, mỗi file thất bại ở lượt đầu để kiểm tra **Retry**. Ô tìm kiếm với từ khóa không khớp cho trạng thái trống. Khi kết nối core, thay bộ đếm giờ bằng trạng thái job, dùng giới hạn do core cung cấp và áp dụng quyền theo workspace.
