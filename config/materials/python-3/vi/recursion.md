---
title: Đệ quy
summary: Hàm tự gọi chính nó để giải bài toán cùng loại nhưng nhỏ hơn; phải có điều kiện dừng (base case) và mỗi lần gọi phải tiến gần tới đó.
links:
  - title: Hướng dẫn Python: định nghĩa hàm (tiếng Anh)
    url: https://docs.python.org/3/tutorial/controlflow.html#defining-functions
  - title: Python Tutor: xem đệ quy chạy từng bước (tiếng Anh)
    url: https://pythontutor.com/visualize.html
---
## Điểm chính

- Đệ quy có hai phần:
  1. **Điều kiện dừng**: khi bài toán đủ nhỏ để trả lời ngay thì `return` luôn.
  2. **Bước đệ quy**: thu nhỏ bài toán một chút, gọi lại chính hàm đó, rồi dùng kết quả để ghép thành đáp án.
- Khi nghĩ về đệ quy, hãy tự hỏi: "Nếu đã có đáp án của bài toán nhỏ hơn một bậc, mình dùng nó thế nào để có đáp án hiện tại?"
- Mỗi lần gọi có tham số và biến riêng, kết quả được trả về dần từng tầng.
- Nếu không có điều kiện dừng hoặc bài toán không nhỏ dần, sẽ báo `RecursionError: maximum recursion depth exceeded`.

## Ví dụ

```python
def countdown(n):
    if n == 0:            # điều kiện dừng
        print("Phóng!")
        return
    print(n)
    countdown(n - 1)      # bài toán nhỏ hơn

countdown(3)              # 3 2 1 Phóng!
```

## Lỗi thường gặp

- Điều kiện dừng sai hoặc bỏ sót trường hợp (ví dụ chỉ kiểm tra `n == 0` nhưng n có thể thành số âm).
- Khi tự gọi lại, quên `return` kết quả nên tầng trên nhận được `None`.
- Tham số không nhỏ đi sau mỗi lần gọi nên không bao giờ dừng.

## Tự kiểm tra

1. Nếu đổi `countdown(n - 1)` trong ví dụ thành `countdown(n)` thì chuyện gì xảy ra?
2. Trong hàm đệ quy của bạn, điều kiện dừng là gì? Mỗi lần gọi, bài toán nhỏ đi như thế nào?
