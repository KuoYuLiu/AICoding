---
title: Kiểu dữ liệu và chuyển kiểu
summary: Dữ liệu có các kiểu như int, float, str; chuyển đổi bằng int(), float(), str(). Không phải lúc nào cũng tính toán lẫn các kiểu khác nhau được.
links:
  - title: Tài liệu Python: kiểu số int và float (tiếng Anh)
    url: https://docs.python.org/3/library/stdtypes.html#numeric-types-int-float-complex
  - title: Tài liệu Python: hàm có sẵn int() (tiếng Anh)
    url: https://docs.python.org/3/library/functions.html#int
  - title: Tài liệu Python: hàm có sẵn float() (tiếng Anh)
    url: https://docs.python.org/3/library/functions.html#float
---
## Điểm chính

| Kiểu | Ví dụ | Dùng cho |
| --- | --- | --- |
| `int` | `7`, `-3` | số nguyên |
| `float` | `3.14`, `2.0` | số có phần thập phân |
| `str` | `"hello"`, `"42"` | văn bản |
| `bool` | `True`, `False` | đúng hoặc sai |

- `type(x)` cho biết x thuộc kiểu gì.
- `int("42")` đổi chuỗi thành số nguyên, `float("2.5")` đổi thành số thập phân, `str(42)` đổi số thành chuỗi.
- `int(3.9)` **bỏ luôn phần thập phân** và cho ra 3, không làm tròn.
- Để đọc nhiều số trên một dòng, thường viết `a, b = map(int, input().split())`: `map` áp dụng `int()` cho từng giá trị.

## Ví dụ

```python
age_text = "18"
age = int(age_text)
print(age + 1)           # 19
print("Tuổi năm sau: " + str(age + 1))
print(int(7.8), float(3))  # 7 3.0
```

## Lỗi thường gặp

- `int("3.5")` báo `ValueError`: chuỗi có dấu thập phân thì phải dùng `float()` trước.
- Cộng trực tiếp chuỗi với số: `"Điểm: " + 90` báo `TypeError`, phải dùng `str(90)` hoặc f-string.
- In ra `5.0` trong khi đề cần số nguyên `5`: kiểm tra xem có dùng `/` hoặc `float()` không.

## Tự kiểm tra

1. Kết quả của `int("8") + int("2")` và `"8" + "2"` lần lượt là gì?
2. Muốn đọc một số có thể có phần thập phân thì dùng hàm nào để chuyển kiểu?
