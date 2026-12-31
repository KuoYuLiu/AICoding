---
title: Kế thừa
summary: Lớp con kế thừa thuộc tính và phương thức của lớp cha, có thể ghi đè (định nghĩa lại) phương thức và gọi bản của lớp cha bằng super().
links:
  - title: Hướng dẫn Python: kế thừa (tiếng Anh)
    url: https://docs.python.org/3/tutorial/classes.html#inheritance
  - title: Tài liệu Python: hàm có sẵn super() (tiếng Anh)
    url: https://docs.python.org/3/library/functions.html#super
---
## Điểm chính

- `class LớpCon(LớpCha):` lớp con tự động có các phương thức của lớp cha.
- Lớp con định nghĩa phương thức cùng tên gọi là **ghi đè**, khi gọi sẽ dùng bản của lớp con.
- `super().__init__(...)` để lớp cha đặt các thuộc tính chung trước, sau đó lớp con thêm thuộc tính của mình.
- `isinstance(đối_tượng, Lớp)` kiểm tra đối tượng có thuộc một lớp (hoặc lớp con của nó) hay không.
- Kế thừa phù hợp với quan hệ "là một loại": xe điện **là một loại** xe.

## Ví dụ

```python
class Vehicle:
    def __init__(self, name):
        self.name = name
    def describe(self):
        return self.name + " có thể di chuyển"

class Boat(Vehicle):
    def describe(self):
        return super().describe() + " trên mặt nước"

print(Boat("Thuyền nhỏ").describe())   # Thuyền nhỏ có thể di chuyển trên mặt nước
```

## Lỗi thường gặp

- Lớp con viết `__init__` riêng nhưng quên gọi `super().__init__(...)` nên không có thuộc tính của lớp cha.
- Viết sai tên phương thức khi ghi đè nên lại gọi bản của lớp cha.
- Dùng kế thừa cho quan hệ "có một" (ví dụ xe "có" bánh), trường hợp này thường dùng thuộc tính sẽ hợp hơn.

## Tự kiểm tra

1. Nếu Boat không định nghĩa describe thì `Boat("Thuyền nhỏ").describe()` cho kết quả gì?
2. Khi nào cần gọi `super().__init__()` trong `__init__` của lớp con?
