---
title: Hàm với def
summary: Dùng def để gói một đoạn chương trình thành hàm có tên, nhận dữ liệu qua tham số và dùng return để trả kết quả về nơi gọi.
links:
  - title: Hướng dẫn Python: định nghĩa hàm (tiếng Anh)
    url: https://docs.python.org/3/tutorial/controlflow.html#defining-functions
  - title: Hướng dẫn Python: giá trị mặc định của tham số (tiếng Anh)
    url: https://docs.python.org/3/tutorial/controlflow.html#default-argument-values
---
## Điểm chính

- Định nghĩa: `def tên_hàm(tham_số):`, phần thụt lề bên dưới là nội dung hàm. Khi định nghĩa thì chưa chạy, chỉ khi **gọi** mới chạy.
- `return giá_trị` trả kết quả về và kết thúc hàm; hàm không có return trả về `None`.
- `print` là in ra màn hình, `return` là đưa giá trị cho nơi gọi, hai việc này khác nhau.
- Biến tạo trong hàm chỉ có hiệu lực trong hàm (biến cục bộ); dữ liệu cần dùng thì truyền vào qua tham số.
- Tham số có thể có giá trị mặc định: `def greet(name, times=1):`.

## Ví dụ

```python
def area(width, height):
    return width * height

room = area(4, 3)
print(room, area(2, 5))   # 12 10
```

## Lỗi thường gặp

- Trong hàm dùng `print` để in kết quả, nhưng bên ngoài lại lấy giá trị trả về để tính, nên nhận được `None`.
- Gọi hàm với số lượng tham số không đúng, báo `TypeError: missing 1 required positional argument`.
- Gọi trước, định nghĩa sau: hàm phải được định nghĩa trước khi gọi.
- Đặt `return` trong vòng lặp nên hàm kết thúc ngay ở lượt đầu tiên.

## Tự kiểm tra

1. Một hàm chỉ có `print(x * 2)` và không có return. Nếu lưu kết quả gọi hàm vào biến thì trong biến là gì?
2. Biến trong hàm có dùng trực tiếp ở ngoài hàm được không?
