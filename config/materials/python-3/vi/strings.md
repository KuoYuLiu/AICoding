---
title: Xử lý chuỗi
summary: Dùng chỉ số và lát cắt để lấy một phần chuỗi, và các phương thức như split, strip, join, replace, upper; bản thân chuỗi không sửa được.
links:
  - title: Hướng dẫn Python: văn bản (chuỗi, chỉ số và lát cắt) (tiếng Anh)
    url: https://docs.python.org/3/tutorial/introduction.html#text
  - title: Tài liệu Python: các phương thức của chuỗi (tiếng Anh)
    url: https://docs.python.org/3/library/stdtypes.html#string-methods
---
## Điểm chính

- Chỉ số bắt đầu từ 0: `s[0]` là ký tự đầu tiên, `s[-1]` là ký tự cuối cùng.
- Lát cắt `s[a:b]` lấy các ký tự từ chỉ số a đến b-1; `s[::-1]` đảo ngược chuỗi.
- `len(s)` là độ dài của chuỗi.
- Các phương thức thường dùng (đều trả về **chuỗi hoặc giá trị mới**, chuỗi gốc không đổi):
  - `s.strip()` bỏ dấu cách ở hai đầu; `s.split()` tách theo dấu cách thành danh sách; `"-".join(list)` nối lại bằng dấu -.
  - `s.upper()`, `s.lower()` đổi chữ hoa, chữ thường; `s.replace("a", "b")` thay thế; `s.count("a")` đếm số lần xuất hiện.
- `ch in s` kiểm tra trong s có ch hay không; `ch.isdigit()`, `ch.isalpha()` kiểm tra loại ký tự.

## Ví dụ

```python
word = "Programming"
print(word[0], word[-1])      # P g
print(word[3:7])              # gram
print(word.lower().count("m"))  # 2
parts = "2026-12-31".split("-")
print("/".join(parts))        # 2026/12/31
```

## Lỗi thường gặp

- Muốn sửa trực tiếp một ký tự: `s[0] = "A"` báo `TypeError`, phải tạo chuỗi mới.
- Gọi phương thức mà không lưu lại: `s.upper()` không làm thay đổi s, phải viết `s = s.upper()`.
- Chỉ số vượt quá phạm vi thì báo `IndexError`: ký tự cuối cùng là `s[len(s) - 1]`.

## Tự kiểm tra

1. `"banana"[1:4]` là gì?
2. Làm thế nào để bỏ dấu cách ở hai đầu của `"  hi  "`?
