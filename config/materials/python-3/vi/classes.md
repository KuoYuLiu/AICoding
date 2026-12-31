---
title: Lớp và đối tượng
summary: Dùng class để định nghĩa kiểu của riêng mình; __init__ đặt thuộc tính khi tạo đối tượng, tham số đầu tiên self của phương thức là chính đối tượng đó.
links:
  - title: Hướng dẫn Python: làm quen với lớp (tiếng Anh)
    url: https://docs.python.org/3/tutorial/classes.html#a-first-look-at-classes
  - title: Hướng dẫn Python: biến của lớp và biến của đối tượng (tiếng Anh)
    url: https://docs.python.org/3/tutorial/classes.html#class-and-instance-variables
---
## Điểm chính

- Lớp là bản thiết kế, đối tượng (thể hiện) là thứ được tạo ra theo bản thiết kế: `c = Counter()`.
- `__init__(self, ...)` tự động chạy khi tạo đối tượng, dùng `self.thuộc_tính = giá_trị` để lưu dữ liệu.
- Phương thức là hàm viết trong lớp, tham số đầu tiên luôn là `self`; khi gọi viết `đối_tượng.phương_thức()`, self được tự động truyền vào.
- Mỗi đối tượng có thuộc tính riêng, không ảnh hưởng lẫn nhau.
- Định nghĩa `__str__` để quyết định `print(đối_tượng)` in ra gì.

## Ví dụ

```python
class Lamp:
    def __init__(self, room):
        self.room = room
        self.on = False

    def toggle(self):
        self.on = not self.on

desk = Lamp("Phòng đọc")
desk.toggle()
print(desk.room, desk.on)   # Phòng đọc True
```

## Lỗi thường gặp

- Quên viết tham số `self` trong phương thức, khi gọi sẽ báo `TypeError`.
- Trong phương thức viết `on = True` thay vì `self.on = True` nên chỉ thay đổi biến cục bộ.
- Viết sai `__init__` (thiếu một dấu gạch dưới) nên thuộc tính không được đặt.

## Tự kiểm tra

1. Tạo hai Lamp, gọi toggle với một cái thì on của cái còn lại có thay đổi không?
2. `self` đại diện cho cái gì?
