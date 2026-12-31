---
title: Định dạng kết quả
summary: Dùng f-string để đưa biến vào chuỗi, phần định dạng sau dấu hai chấm chỉnh số chữ số thập phân, độ rộng và căn lề, ví dụ f"{x:.2f}".
links:
  - title: Hướng dẫn Python: chuỗi định dạng (f-string) (tiếng Anh)
    url: https://docs.python.org/3/tutorial/inputoutput.html#formatted-string-literals
  - title: Tài liệu Python: ngôn ngữ mô tả định dạng (tiếng Anh)
    url: https://docs.python.org/3/library/string.html#formatspec
---
## Điểm chính

- Thêm `f` trước chuỗi, trong dấu ngoặc nhọn đặt biến hoặc biểu thức: `f"Tổng cộng {count} cái"`.
- Sau dấu hai chấm viết định dạng:
  - `{x:.2f}`: làm tròn đến 2 chữ số thập phân (luôn in đủ 2 chữ số, ví dụ `3.10`).
  - `{n:5}`: rộng ít nhất 5 ký tự; `{s:>5}` căn phải, `{s:<5}` căn trái, `{s:^5}` căn giữa.
  - `{n:05}`: nếu chưa đủ 5 chữ số thì thêm số 0 ở phía trước.
  - `{n:,}`: thêm dấu phẩy sau mỗi ba chữ số.
- `round(x, 2)` chỉ làm tròn con số, khi in có thể là `3.1`, không phải lúc nào cũng đủ hai chữ số. Muốn cố định số chữ số thì dùng định dạng.

## Ví dụ

```python
price = 12.5
item = "Trà"
print(f"{item} có giá {price:.2f} đô la")  # Trà có giá 12.50 đô la
print(f"[{item:>5}]")                      # [  Trà]
print(f"{7:03}")                           # 007
```

## Lỗi thường gặp

- Quên thêm `f` trước chuỗi nên in ra nguyên văn `{price}`.
- Đề cần 1 chữ số thập phân nhưng in ra rất nhiều chữ số: dùng `:.1f`.
- Thiếu dấu hai chấm: phải viết `{x:.2f}`, không phải `{x.2f}`.

## Tự kiểm tra

1. `f"{3.14159:.3f}"` cho kết quả gì?
2. Muốn số căn phải và chiếm 6 ký tự thì viết định dạng thế nào?
