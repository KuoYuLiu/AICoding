---
title: Đọc dữ liệu với input
summary: input() đọc cả một dòng và trả về chuỗi; muốn dùng như số phải chuyển kiểu trước, một dòng có nhiều giá trị thì tách bằng split().
links:
  - title: Tài liệu Python: hàm có sẵn input() (tiếng Anh)
    url: https://docs.python.org/3/library/functions.html#input
  - title: Tài liệu Python: phương thức chuỗi str.split() (tiếng Anh)
    url: https://docs.python.org/3/library/stdtypes.html#str.split
---
## Điểm chính

- Mỗi lần gọi `input()` đọc **một dòng**, kết quả luôn là **chuỗi** (kể cả khi người dùng nhập số).
- Hệ thống chấm đưa dữ liệu vào từng dòng một. Nếu đề nói "dòng thứ nhất… dòng thứ hai…" thì gọi `input()` bấy nhiêu lần.
- Khi giải bài, không đặt lời nhắc trong `input()`, ví dụ `input("Hãy nhập số: ")`. Lời nhắc sẽ bị in ra và làm kết quả thừa nội dung.
- Khi một dòng có nhiều giá trị (cách nhau bằng dấu cách), dùng `input().split()` để tách thành danh sách các chuỗi.

## Ví dụ

```python
city = input()                 # đọc một dòng, ví dụ Taipei
words = input().split()        # "red green blue" thành ['red', 'green', 'blue']
print(city, len(words))
```

## Lỗi thường gặp

- Cộng trực tiếp kết quả của `input()`: `"3" + "4"` cho ra `"34"`, không phải 7.
- Hai số nằm trên một dòng nhưng lại gọi `input()` hai lần. Lần thứ hai sẽ đọc dòng tiếp theo, hoặc báo `EOFError` nếu không còn dữ liệu.
- Đầu và cuối dữ liệu vào có thể thừa dấu cách, dùng `strip()` để bỏ đi.

## Tự kiểm tra

1. Nếu nhập `12` thì `input() * 2` cho kết quả gì? Vì sao?
2. Nếu dòng nhập vào là `3 5`, làm thế nào để lấy hai giá trị riêng biệt?
