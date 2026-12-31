---
title: Biến và phép gán
summary: Biến là tên dùng để lưu giá trị; = nghĩa là lưu giá trị bên phải vào tên bên trái, không phải dấu bằng trong toán học.
links:
  - title: Hướng dẫn Python: dùng Python như máy tính (biến) (tiếng Anh)
    url: https://docs.python.org/3/tutorial/introduction.html#numbers
  - title: Hướng dẫn Python: những bước lập trình đầu tiên (gán nhiều biến) (tiếng Anh)
    url: https://docs.python.org/3/tutorial/introduction.html#first-steps-towards-programming
---
## Điểm chính

- `x = 5` nghĩa là "lưu 5 vào tên x". Tính vế phải trước, rồi lưu vào vế trái.
- Có thể gán lại cho cùng một biến, giá trị mới sẽ thay giá trị cũ.
- `x = x + 1` nghĩa là "lấy giá trị hiện tại của x cộng 1, rồi lưu lại vào x", rất hay gặp trong chương trình.
- Tên biến có thể gồm chữ cái, chữ số và dấu gạch dưới, không được bắt đầu bằng chữ số, có phân biệt chữ hoa và chữ thường. Tên có ý nghĩa (ví dụ `price`, `count`) dễ đọc hơn `a`, `b`.
- Gán nhiều biến cùng lúc: `a, b = 1, 2`; hoán đổi hai biến: `a, b = b, a`.

## Ví dụ

```python
apples = 3
apples = apples + 2   # tính 3 + 2 trước, rồi lưu lại vào apples
print(apples)         # 5
left, right = "trái", "phải"
left, right = right, left
print(left, right)    # phải trái
```

## Lỗi thường gặp

- Dùng biến khi chưa gán giá trị, xuất hiện `NameError: name 'x' is not defined`.
- Viết sai tên (`total` thành `totla`), Python sẽ coi đó là một biến khác.
- Nhầm `=` (gán) với `==` (so sánh có bằng nhau không).

## Tự kiểm tra

1. Sau khi chạy `n = 4`, `n = n * 2`, `n = n - 1` thì n bằng bao nhiêu?
2. Không dùng biến thứ ba, làm thế nào để hoán đổi giá trị của `a` và `b`?
