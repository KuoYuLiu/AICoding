---
title: Đọc và ghi tệp
summary: Mở tệp bằng with open(tên_tệp, chế_độ); "r" đọc, "w" ghi đè, "a" thêm vào cuối; đọc từng dòng, ghi bằng write, rời khỏi with thì tệp tự đóng.
links:
  - title: Hướng dẫn Python: đọc và ghi tệp (tiếng Anh)
    url: https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files
  - title: Hướng dẫn Python: các phương thức của đối tượng tệp (tiếng Anh)
    url: https://docs.python.org/3/tutorial/inputoutput.html#methods-of-file-objects
  - title: Tài liệu Python: hàm có sẵn open() (tiếng Anh)
    url: https://docs.python.org/3/library/functions.html#open
---
## Điểm chính

- `with open("data.txt", "w", encoding="utf-8") as f:`, trong phần thụt lề dùng f để đọc hoặc ghi; rời khỏi with thì tệp tự đóng.
- Chế độ: `"r"` đọc (mặc định), `"w"` ghi (**xóa sạch** nội dung cũ), `"a"` thêm vào cuối.
- Ghi: `f.write("chữ\n")`, `write` không tự xuống dòng, phải tự thêm `\n`.
- Đọc: `f.read()` đọc toàn bộ thành một chuỗi; `for line in f:` đọc từng dòng, cuối mỗi dòng có `\n` nên thường dùng kèm `line.strip()`.
- Phải ghi xong và đóng tệp, rồi mở lại thì mới đọc được nội dung vừa ghi.

## Ví dụ

```python
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("first\n")
    f.write("second\n")
with open("notes.txt", encoding="utf-8") as f:
    for line in f:
        print(line.strip().upper())
```

## Lỗi thường gặp

- Dùng `"w"` mở tệp đã có dữ liệu nên nội dung cũ bị xóa.
- Quên `\n` khi ghi nên tất cả dính trên một dòng.
- Mỗi dòng đọc vào còn kèm `\n`, in trực tiếp sẽ thừa một dòng trống.
- Đọc tệp không tồn tại, báo `FileNotFoundError`.

## Tự kiểm tra

1. Muốn thêm một dòng vào cuối tệp mà không xóa nội dung cũ thì dùng chế độ nào?
2. Vì sao khi đọc từng dòng thường viết `line.strip()`?
