---
title: Vòng lặp for và range
summary: for lần lượt lấy từng giá trị để lặp; range(a, b) bắt đầu từ a, không gồm b; range(a, b, step) cho phép chọn bước nhảy.
links:
  - title: Hướng dẫn Python: câu lệnh for (tiếng Anh)
    url: https://docs.python.org/3/tutorial/controlflow.html#for-statements
  - title: Hướng dẫn Python: hàm range() (tiếng Anh)
    url: https://docs.python.org/3/tutorial/controlflow.html#the-range-function
---
## Điểm chính

- `for biến in dãy_giá_trị:` lần lượt đưa từng giá trị vào biến, mỗi giá trị chạy các dòng thụt lề một lần.
- `range(5)` tạo ra 0, 1, 2, 3, 4 (5 số, **không gồm 5**).
- `range(a, b)` đi từ a đến b-1; `range(a, b, step)` mỗi lần cộng step, step có thể là số âm (đếm ngược).
- Muốn "lặp n lần" thì viết `for i in range(n):`.
- Cũng có thể duyệt trực tiếp chuỗi hoặc danh sách: `for ch in "abc":`.

## Ví dụ

```python
for i in range(3):
    print("lượt", i)           # i là 0, 1, 2
for k in range(10, 0, -3):
    print(k, end=" ")          # 10 7 4 1
```

## Lỗi thường gặp

- Muốn chạy từ 1 đến n nhưng viết `range(n)`: sẽ là từ 0 đến n-1. Muốn gồm cả n thì viết `range(1, n + 1)`.
- Đếm ngược mà quên để step là số âm, `range(10, 0)` sẽ không chạy lần nào.
- Các dòng trong vòng lặp không thụt lề nên chỉ chạy một lần.

## Tự kiểm tra

1. `range(2, 11, 2)` tạo ra những số nào?
2. Muốn in ra 5, 4, 3, 2, 1 thì viết range thế nào?
