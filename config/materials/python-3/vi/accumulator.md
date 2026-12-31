---
title: Cộng dồn và đếm
summary: Đặt giá trị ban đầu trước vòng lặp, trong vòng lặp cộng dần hoặc đếm; vị trí đặt và giá trị ban đầu quyết định kết quả đúng hay sai.
links:
  - title: Hướng dẫn Python: câu lệnh for (tiếng Anh)
    url: https://docs.python.org/3/tutorial/controlflow.html#for-statements
  - title: Tài liệu Python: hàm có sẵn sum() (tiếng Anh)
    url: https://docs.python.org/3/library/functions.html#sum
---
## Điểm chính

- Ba bước: đặt giá trị ban đầu **trước vòng lặp** → cập nhật **trong vòng lặp** → dùng kết quả **sau vòng lặp**.
- Tính tổng thường bắt đầu từ 0; tính tích bắt đầu từ 1; tìm giá trị lớn nhất có thể bắt đầu bằng giá trị đầu tiên.
- Đếm: khi thỏa điều kiện thì `count += 1`.
- Nếu đặt giá trị ban đầu bên trong vòng lặp, nó sẽ bị đặt lại ở mỗi lượt và cuối cùng chỉ còn giá trị của lượt cuối.

## Ví dụ

```python
scores = [70, 85, 92, 58]
passed = 0
for s in scores:
    if s >= 60:
        passed += 1
print("Số người đạt:", passed)   # 3
```

## Lỗi thường gặp

- Đặt `passed = 0` trong vòng lặp nên kết quả luôn là 0 hoặc 1.
- Tính tích nhưng giá trị ban đầu là 0 nên kết quả luôn bằng 0.
- In kết quả ngay trong vòng lặp nên ra rất nhiều dòng. Khi đề chỉ cần đáp án cuối cùng, đặt `print` ngoài vòng lặp (không thụt lề).

## Tự kiểm tra

1. Muốn tính tích của một dãy số thì giá trị ban đầu của biến phải là bao nhiêu?
2. Trong ví dụ, nếu thụt lề `print` vào trong for thì kết quả in ra sẽ như thế nào?
