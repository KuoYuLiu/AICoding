---
title: Vòng lặp lồng nhau
summary: Đặt vòng lặp trong vòng lặp: vòng ngoài đi một bước thì vòng trong chạy trọn vẹn từ đầu; thường dùng để xử lý "từng ô của từng hàng".
links:
  - title: Hướng dẫn Python: câu lệnh for (tiếng Anh)
    url: https://docs.python.org/3/tutorial/controlflow.html#for-statements
  - title: Python Tutor: xem chương trình chạy từng bước (tiếng Anh)
    url: https://pythontutor.com/visualize.html
---
## Điểm chính

- Vòng ngoài `for i in range(3)`, vòng trong `for j in range(4)`: lệnh ở vòng trong chạy tổng cộng 3 × 4 = 12 lần.
- Phạm vi của vòng trong có thể thay đổi theo biến vòng ngoài, ví dụ `range(i + 1)`, nhờ đó vẽ được hình tam giác.
- In xong một hàng mới xuống dòng: vòng trong dùng `print(..., end="")` để không xuống dòng, sau khi vòng trong kết thúc (ở mức thụt lề của vòng ngoài) mới gọi `print()`.
- Hai vòng dùng tên biến khác nhau (ví dụ i và j), không trùng nhau.

## Ví dụ

```python
for row in range(1, 4):
    for col in range(row):
        print("#", end="")
    print()
# in ra:
# #
# ##
# ###
```

## Lỗi thường gặp

- Thụt lề sai mức cho lệnh `print()` xuống dòng: đặt ở vòng trong thì mỗi ô đều xuống dòng, đặt ngoài cả hai vòng thì chỉ xuống dòng một lần.
- Hai vòng dùng cùng một tên biến nên ghi đè lên nhau.
- Biến cần tính lại cho mỗi hàng (ví dụ tổng của từng hàng) phải được đặt lại trong vòng ngoài, trước vòng trong.

## Tự kiểm tra

1. Vòng ngoài chạy 5 lần, vòng trong chạy `range(row)` (row từ 1 đến 5), vòng trong chạy tổng cộng mấy lần?
2. Muốn ví dụ in 3 dấu # ở mỗi hàng thì sửa chỗ nào?
