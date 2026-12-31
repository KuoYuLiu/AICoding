---
title: Danh sách hai chiều
summary: Danh sách chứa danh sách có thể biểu diễn bảng hoặc ma trận; grid[i][j] là hàng i cột j, dùng vòng lặp lồng nhau để duyệt từng ô.
links:
  - title: Hướng dẫn Python: danh sách lồng nhau (tiếng Anh)
    url: https://docs.python.org/3/tutorial/introduction.html#lists
  - title: Hướng dẫn Python: list comprehension lồng nhau (tiếng Anh)
    url: https://docs.python.org/3/tutorial/datastructures.html#nested-list-comprehensions
---
## Điểm chính

- `grid = [[1, 2, 3], [4, 5, 6]]` có 2 hàng 3 cột; `grid[1][0]` là 4 (hàng trước, cột sau).
- Số hàng là `len(grid)`, số cột là `len(grid[0])`.
- Duyệt từng ô: vòng ngoài chạy theo hàng, vòng trong chạy theo cột.
- Tạo bảng r hàng c cột toàn số 0: `[[0] * c for _ in range(r)]`.
- **Không** viết `[[0] * c] * r`: mọi hàng sẽ là cùng một danh sách, sửa một ô thì cả cột đó thay đổi theo.

## Ví dụ

```python
seats = [["A1", "A2"], ["B1", "B2"], ["C1", "C2"]]
for r in range(len(seats)):
    for c in range(len(seats[r])):
        print(seats[r][c], end=" ")
    print()
print(seats[2][1])   # C2
```

## Lỗi thường gặp

- Viết ngược thứ tự chỉ số hàng và cột, báo `IndexError` hoặc lấy sai giá trị.
- Khi đọc bảng, mỗi hàng phải được `split()` và chuyển kiểu riêng, lưu thành một danh sách mới rồi mới `append` vào bảng.
- Các hàng được sao chép bằng `* r` dùng chung một danh sách (xem phần điểm chính ở trên).

## Tự kiểm tra

1. `[[1, 2], [3, 4], [5, 6]]` có mấy hàng mấy cột? `[2][0]` bằng bao nhiêu?
2. Muốn tính tổng của từng hàng thì phải đặt lại biến tổng ở vòng lặp nào?
