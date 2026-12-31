---
title: Xuất dữ liệu với print
summary: print in giá trị ra màn hình; giữa các giá trị có một dấu cách và in xong thì xuống dòng, có thể đổi bằng sep và end.
links:
  - title: Hướng dẫn Python: những bước lập trình đầu tiên (cách dùng print) (tiếng Anh)
    url: https://docs.python.org/3/tutorial/introduction.html#first-steps-towards-programming
  - title: Tài liệu Python: hàm có sẵn print() (tiếng Anh)
    url: https://docs.python.org/3/library/functions.html#print
---
## Điểm chính

- `print(giá_trị)` in giá trị ra, in xong tự động xuống dòng.
- Muốn in nhiều giá trị cùng lúc thì ngăn cách bằng dấu phẩy: `print(a, b)`. Mặc định giữa các giá trị có **một dấu cách**.
- `sep` quyết định đặt gì giữa các giá trị, `end` quyết định in gì ở cuối (mặc định là xuống dòng `\n`).
- Chuỗi phải có dấu ngoặc kép. Không có dấu ngoặc kép thì đó là tên biến, và giá trị trong biến sẽ được in ra.

## Ví dụ

```python
name = "Mai"
print("Xin chào", name)         # Xin chào Mai
print("2026", "12", "31", sep="/")  # 2026/12/31
print("Đang tải", end="...")
print("xong")                   # Đang tải...xong
```

## Lỗi thường gặp

- Đề yêu cầu kết quả không có dấu cách nhưng lại dùng `print(a, b)` nên bị thừa một dấu cách. Có thể dùng `sep=""` hoặc nối chuỗi trước.
- In thêm lời giải thích, ví dụ `print("Đáp án là", x)`. Hệ thống chấm chỉ so sánh nội dung đề yêu cầu, chữ thừa sẽ bị tính là sai.
- Viết `print` thành `Print`: Python phân biệt chữ hoa và chữ thường.

## Tự kiểm tra

1. `print("A", "B", sep="-")` in ra gì?
2. Muốn kết quả của hai lần `print` nằm trên cùng một dòng thì đổi tham số nào?
