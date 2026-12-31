---
title: Tuple và tập hợp set
summary: tuple là nhóm giá trị không sửa được, có thể tách ra cho nhiều biến; set tự động bỏ phần tử trùng, tính được giao, hợp và hiệu.
links:
  - title: Hướng dẫn Python: tuple và dãy (tiếng Anh)
    url: https://docs.python.org/3/tutorial/datastructures.html#tuples-and-sequences
  - title: Hướng dẫn Python: tập hợp (tiếng Anh)
    url: https://docs.python.org/3/tutorial/datastructures.html#sets
---
## Điểm chính

- tuple: `point = (3, 4)`, tạo xong thì không sửa được; tách ra bằng `x, y = point`.
- Hàm có thể dùng tuple để trả về nhiều giá trị cùng lúc: `return low, high`.
- set: `s = {1, 2, 3}`, tập hợp rỗng phải viết `set()` (`{}` là từ điển rỗng).
- set không có thứ tự và không có phần tử trùng: `set([3, 1, 3])` là `{1, 3}`.
- Phép toán tập hợp: `a & b` giao, `a | b` hợp, `a - b` hiệu; kiểm tra `x in s` rất nhanh.
- Muốn in kết quả theo thứ tự thì dùng `sorted(s)`.

## Ví dụ

```python
size = (1920, 1080)
w, h = size
print(w * h)
club_a = {"An", "Nam", "Mai"}
club_b = {"Nam", "Hoa"}
print(sorted(club_a & club_b))   # ['Nam']
print(len(club_a | club_b))      # 4
```

## Lỗi thường gặp

- Muốn sửa tuple: `size[0] = 1280` báo `TypeError`.
- In trực tiếp set nên thứ tự khác với yêu cầu của đề: dùng `sorted()` trước rồi mới in.
- tuple chỉ có một phần tử phải thêm dấu phẩy: `(5,)`.

## Tự kiểm tra

1. `len(set("hello"))` bằng bao nhiêu?
2. Dùng toán tử nào để lấy các phần tử có trong cả hai tập hợp?
