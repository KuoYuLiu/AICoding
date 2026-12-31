---
title: Phép tính số học
summary: Ý nghĩa của + - * / // % **; / luôn cho kết quả float, // là chia nguyên (làm tròn xuống), % là số dư.
links:
  - title: Hướng dẫn Python: dùng Python như máy tính (số) (tiếng Anh)
    url: https://docs.python.org/3/tutorial/introduction.html#numbers
  - title: Tài liệu Python: thứ tự ưu tiên của toán tử (tiếng Anh)
    url: https://docs.python.org/3/reference/expressions.html#operator-precedence
---
## Điểm chính

| Toán tử | Ý nghĩa | Ví dụ | Kết quả |
| --- | --- | --- | --- |
| `+ - *` | cộng, trừ, nhân | `6 * 7` | `42` |
| `/` | chia, kết quả luôn là float | `7 / 2` | `3.5` |
| `//` | chia nguyên, làm tròn xuống | `7 // 2` | `3` |
| `%` | số dư | `7 % 2` | `1` |
| `**` | lũy thừa | `2 ** 10` | `1024` |

- Nhân chia trước, cộng trừ sau, `**` được tính trước tiên. Khi không chắc thì thêm dấu ngoặc.
- `x % 2 == 0` dùng để kiểm tra số chẵn; `n % 10` lấy chữ số hàng đơn vị, `n // 10` bỏ chữ số hàng đơn vị.
- Viết tắt: `x += 3` giống `x = x + 3`, `-=` và `*=` cũng tương tự.

## Ví dụ

```python
minutes = 135
print(minutes // 60, "giờ", minutes % 60, "phút")  # 2 giờ 15 phút
print(10 / 4, 10 // 4)                          # 2.5 2
print((2 + 3) * 4, 2 + 3 * 4)                   # 20 14
```

## Lỗi thường gặp

- Đề cần kết quả là số nguyên nhưng lại dùng `/` nên in ra `5.0`.
- `//` với số âm cũng làm tròn xuống: `-7 // 2` là `-4`, không phải `-3`.
- Quên dấu ngoặc: trung bình phải viết `(a + b) / 2`, không phải `a + b / 2`.

## Tự kiểm tra

1. `17 // 5` và `17 % 5` lần lượt bằng bao nhiêu?
2. Dùng `%` thế nào để kiểm tra một số có phải bội số của 3 không?
