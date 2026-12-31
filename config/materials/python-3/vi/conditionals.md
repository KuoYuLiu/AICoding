---
title: Câu điều kiện if
summary: if / elif / else chỉ đi theo một nhánh; thụt lề quyết định dòng lệnh thuộc nhánh nào, điều kiện được kiểm tra từ trên xuống dưới.
links:
  - title: Hướng dẫn Python: câu lệnh if (tiếng Anh)
    url: https://docs.python.org/3/tutorial/controlflow.html#if-statements
---
## Điểm chính

- Cách viết: sau `if điều_kiện:` có dấu hai chấm, chỉ những dòng **thụt lề** bên dưới (thường 4 dấu cách) mới thuộc nhánh này.
- `elif` là "nếu không thì nếu", `else` là "tất cả điều kiện trên đều sai". Cả nhóm if / elif / else chỉ chạy **một** nhánh.
- Điều kiện được kiểm tra từ trên xuống, điều kiện đúng đầu tiên sẽ chạy và các điều kiện sau không được kiểm tra nữa. Vì vậy khi xét khoảng giá trị phải chú ý thứ tự.
- Các câu `if` riêng biệt là những lần kiểm tra độc lập; chỉ `elif` mới loại trừ các điều kiện phía trước.

## Ví dụ

```python
speed = 72
if speed > 100:
    print("quá nhanh")
elif speed >= 60:
    print("bình thường")
else:
    print("hơi chậm")
```

## Lỗi thường gặp

- Quên dấu hai chấm hoặc thụt lề không đều, xuất hiện `SyntaxError` hoặc `IndentationError`.
- Xét khoảng giá trị sai thứ tự: nếu kiểm tra `>= 60` trước `>= 90` thì điểm 90 sẽ rơi vào điều kiện đầu tiên.
- Cần `elif` nhưng lại viết nhiều `if`, một giá trị thỏa mãn nhiều điều kiện sẽ in ra nhiều dòng.

## Tự kiểm tra

1. Trong ví dụ trên, nếu `speed = 100` thì in ra gì?
2. Viết hai câu `if` liên tiếp khác gì với `if` + `elif`?
