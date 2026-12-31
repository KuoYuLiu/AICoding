---
title: Gỡ lỗi và trường hợp đặc biệt
summary: Đọc hiểu loại lỗi và số dòng, dùng print để theo dõi biến, và tự thử các trường hợp như 0, số âm, dữ liệu rỗng, giá trị lớn nhất.
links:
  - title: Hướng dẫn Python: lỗi và ngoại lệ (tiếng Anh)
    url: https://docs.python.org/3/tutorial/errors.html
  - title: Tài liệu Python: các ngoại lệ có sẵn (tiếng Anh)
    url: https://docs.python.org/3/library/exceptions.html
  - title: Python Tutor: xem chương trình chạy từng bước (tiếng Anh)
    url: https://pythontutor.com/visualize.html
---
## Điểm chính

- Đọc thông báo lỗi từ **dòng cuối cùng**: trước dấu hai chấm là loại lỗi, sau đó là giải thích; `line số` ở phía trên là số dòng xảy ra lỗi.
- Các loại lỗi thường gặp:
  - `SyntaxError` / `IndentationError`: viết sai cú pháp hoặc thụt lề, chương trình chưa bắt đầu chạy.
  - `NameError`: dùng tên chưa định nghĩa (hoặc viết sai).
  - `TypeError`: kiểu dữ liệu không dùng như vậy được, ví dụ chuỗi cộng với số.
  - `ValueError`: nội dung giá trị không phù hợp, ví dụ `int("abc")`.
  - `IndexError` / `KeyError`: chỉ số hoặc khóa không tồn tại.
  - `ZeroDivisionError`: chia cho 0.
- Dùng `print` in các biến ở giữa chương trình để xem bước nào khác với dự đoán (nhớ xóa trước khi nộp).
- Chạy đúng ví dụ không có nghĩa là đúng tất cả. Hãy tự thử: giá trị nhỏ nhất, 0, số âm, chỉ có một phần tử, tất cả giống nhau, số rất lớn.

## Ví dụ

```python
data = [4, 8, 15]
total = 0
for x in data:
    total += x
    print("hiện tại x =", x, "total =", total)   # để gỡ lỗi, xong thì xóa
```

## Lỗi thường gặp

- Chỉ nhìn dòng đầu của thông báo lỗi rồi đoán, không xem loại lỗi ở dòng cuối.
- Quên xóa `print` dùng để gỡ lỗi, kết quả thừa nội dung nên bị tính là sai.
- Thấy ví dụ chạy đúng là nghĩ đã xong, không nghĩ đến trường hợp đặc biệt.

## Tự kiểm tra

1. Khi thấy `ValueError: invalid literal for int() with base 10: '3.5'`, bạn sẽ kiểm tra dòng nào và giá trị nào trước?
2. Khi dữ liệu vào là 0 hoặc chỉ có một phần tử, chương trình của bạn in ra gì?
