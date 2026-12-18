# Tìm kiếm nhị phân

Trang wiki mô phỏng dùng để thử prompt S12. Mã trang `binary-search`, revision mẫu `r1`.

## Điều kiện đầu vào

Tìm kiếm nhị phân trên mảng tăng dần yêu cầu mảng đã được sắp xếp theo thứ tự tăng dần trước khi tìm.

## So sánh với phần tử giữa

Ở mỗi bước, so sánh giá trị cần tìm với phần tử giữa của khoảng đang xét. Nếu hai giá trị bằng nhau, trả về vị trí phần tử giữa.

## Thu hẹp khoảng tìm

Nếu giá trị cần tìm nhỏ hơn phần tử giữa, chỉ giữ nửa bên trái. Nếu lớn hơn, chỉ giữ nửa bên phải.
