---
title: Vòng lặp while
summary: while lặp lại khi điều kiện còn đúng; trong vòng lặp phải có thay đổi làm điều kiện cuối cùng thành sai, nếu không sẽ lặp vô hạn.
links:
  - title: Hướng dẫn Python: những bước lập trình đầu tiên (vòng lặp while) (tiếng Anh)
    url: https://docs.python.org/3/tutorial/introduction.html#first-steps-towards-programming
  - title: Hướng dẫn Python: break và continue (tiếng Anh)
    url: https://docs.python.org/3/tutorial/controlflow.html#break-and-continue-statements
---
## Điểm chính

- `while điều_kiện:` kiểm tra điều kiện trước mỗi lượt, đúng thì chạy một lượt, sai thì thoát.
- Phù hợp khi "không biết cần lặp bao nhiêu lần, chỉ biết khi nào dừng", ví dụ đọc liên tục cho đến khi gặp ký hiệu kết thúc.
- Trong vòng lặp phải thay đổi biến dùng trong điều kiện, nếu không điều kiện luôn đúng và chương trình không dừng (hệ thống chấm báo quá thời gian).
- `break` thoát khỏi vòng lặp ngay; `continue` bỏ qua phần còn lại của lượt này và quay về kiểm tra điều kiện.

## Ví dụ

```python
battery = 100
while battery > 20:
    battery -= 30
    print("còn lại", battery)
print("Hãy sạc pin")
```

## Lỗi thường gặp

- Quên cập nhật biến (nếu ví dụ trên thiếu `battery -= 30` thì sẽ thành vòng lặp vô hạn).
- Dùng `>=` hay `>` sẽ chênh nhau một lượt, khiến kết quả tính thừa hoặc thiếu một lần.
- Dùng `while True:` nhưng không có `break` để thoát.

## Tự kiểm tra

1. Ví dụ trên in ra tổng cộng mấy dòng "còn lại …"?
2. Trường hợp nào dùng while tự nhiên hơn for?
