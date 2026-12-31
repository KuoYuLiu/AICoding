---
title: Xử lý ngoại lệ
summary: Dùng try / except để bắt lỗi có thể xảy ra khi chạy (ví dụ ValueError, ZeroDivisionError), giúp chương trình xử lý thay vì bị dừng đột ngột.
links:
  - title: Hướng dẫn Python: xử lý ngoại lệ (tiếng Anh)
    url: https://docs.python.org/3/tutorial/errors.html#handling-exceptions
  - title: Hướng dẫn Python: ném ngoại lệ (tiếng Anh)
    url: https://docs.python.org/3/tutorial/errors.html#raising-exceptions
  - title: Tài liệu Python: các ngoại lệ có sẵn (tiếng Anh)
    url: https://docs.python.org/3/library/exceptions.html
---
## Điểm chính

- Đặt đoạn lệnh có thể gây lỗi trong `try:`; khi có lỗi thì chuyển đến `except LoạiLỗi:` tương ứng để xử lý, chương trình không bị dừng đột ngột.
- Hãy chỉ rõ loại lỗi (`except ValueError:`), đừng chỉ viết `except:` vì sẽ bắt mọi lỗi và che mất lỗi thật.
- Có thể bắt nhiều loại: `except (ValueError, ZeroDivisionError):`.
- `else:` chạy khi không có lỗi; `finally:` luôn luôn chạy.
- `raise ValueError("giải thích")` để tự ném ra lỗi.

## Ví dụ

```python
text = "12a"
try:
    n = int(text)
    print(100 / n)
except ValueError:
    print("không phải số nguyên")
except ZeroDivisionError:
    print("không thể chia cho 0")
```

## Lỗi thường gặp

- Đặt quá nhiều lệnh trong `try` nên không biết dòng nào gây lỗi.
- Viết sai loại lỗi nên không bắt được, chương trình vẫn bị dừng.
- Không làm gì trong except (`pass`), khiến lỗi biến mất mà không ai biết.

## Tự kiểm tra

1. Trong ví dụ, khi `text = "0"` thì in ra gì?
2. Vì sao nên viết `except ValueError:` thay vì chỉ viết `except:`?
