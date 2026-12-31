---
title: Mô-đun và import
summary: Dùng import để sử dụng chức năng có sẵn của thư viện chuẩn (ví dụ math); import math thì viết math.sqrt, from math import sqrt thì viết thẳng sqrt.
links:
  - title: Hướng dẫn Python: mô-đun (tiếng Anh)
    url: https://docs.python.org/3/tutorial/modules.html
  - title: Tài liệu Python: các hàm toán học math (tiếng Anh)
    url: https://docs.python.org/3/library/math.html
  - title: Tài liệu Python: tổng quan thư viện chuẩn (tiếng Anh)
    url: https://docs.python.org/3/library/index.html
---
## Điểm chính

- Sau `import math`, dùng `math.tên`: `math.sqrt(16)`, `math.pi`, `math.ceil(2.1)`.
- Sau `from math import sqrt, pi` có thể viết thẳng `sqrt(16)`.
- `import` thường đặt ở đầu tệp.
- Các mô-đun chuẩn hay dùng: `math` (toán), `random` (số ngẫu nhiên), `statistics` (trung bình, trung vị), `collections` (đếm bằng `Counter`).
- Môi trường chấm chỉ có thư viện chuẩn, không dùng được các gói phải cài thêm.

## Ví dụ

```python
import math
from statistics import mean

print(math.ceil(7 / 2))      # 4 (làm tròn lên)
print(math.gcd(12, 18))      # 6 (ước chung lớn nhất)
print(mean([2, 4, 9]))       # 5
```

## Lỗi thường gặp

- Sau `import math` lại viết thẳng `sqrt(9)`, báo `NameError`.
- Đặt tên tệp là `math.py` hoặc `random.py` sẽ che mất mô-đun chuẩn.
- `math.sqrt` trả về float: `math.sqrt(16)` là `4.0`, khi cần số nguyên phải chuyển kiểu.

## Tự kiểm tra

1. Sau `from math import floor` thì gọi floor như thế nào?
2. `math.ceil` và `math.floor` khác nhau ở điểm nào?
