---
title: So sánh và phép logic
summary: Phép so sánh (== != < > <= >=) cho kết quả True hoặc False; dùng and, or, not để kết hợp nhiều điều kiện.
links:
  - title: Tài liệu Python: phép so sánh (tiếng Anh)
    url: https://docs.python.org/3/library/stdtypes.html#comparisons
  - title: Tài liệu Python: phép logic and, or, not (tiếng Anh)
    url: https://docs.python.org/3/library/stdtypes.html#boolean-operations-and-or-not
  - title: Hướng dẫn Python: thêm về điều kiện (tiếng Anh)
    url: https://docs.python.org/3/tutorial/datastructures.html#more-on-conditions
---
## Điểm chính

- `==` là "có bằng nhau không", `!=` là "có khác nhau không"; một dấu bằng `=` là phép gán.
- Kết quả so sánh là giá trị logic `True` hoặc `False`, có thể lưu vào biến hoặc đặt thẳng vào `if`.
- `and`: cả hai bên đúng thì mới đúng; `or`: có một bên đúng là đúng; `not`: đảo ngược lại.
- Python cho phép so sánh liên tiếp: `0 <= score <= 100` giống `0 <= score and score <= 100`.
- Chuỗi cũng so sánh được, so theo thứ tự ký tự (`"apple" < "banana"` là True), và có phân biệt chữ hoa, chữ thường.

## Ví dụ

```python
temp = 28
is_hot = temp >= 30
print(is_hot)                      # False
weekend = True
print(weekend and not is_hot)      # True
print(10 <= temp <= 35)            # True
```

## Lỗi thường gặp

- Viết `if x = 3:` trong điều kiện sẽ bị lỗi cú pháp.
- `x == 1 or 2` luôn đúng: phải viết `x == 1 or x == 2`, hoặc `x in (1, 2)`.
- So sánh chuỗi `"10"` với số `10`: kết quả là không bằng nhau (khác kiểu).

## Tự kiểm tra

1. Kết quả của `not (3 > 5) and 2 == 2` là gì?
2. Viết "tuổi từ 13 đến 19 (kể cả hai đầu)" thành một điều kiện như thế nào?
