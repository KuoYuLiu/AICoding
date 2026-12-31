---
title: Sắp xếp và tìm kiếm
summary: Sắp xếp bằng sorted hoặc sort (key chọn tiêu chí, reverse đảo thứ tự); tìm lần lượt từng phần tử, hoặc tìm nhị phân khi dữ liệu đã sắp xếp.
links:
  - title: Tài liệu Python: kỹ thuật sắp xếp (tiếng Anh)
    url: https://docs.python.org/3/howto/sorting.html
  - title: Tài liệu Python: hàm có sẵn sorted() (tiếng Anh)
    url: https://docs.python.org/3/library/functions.html#sorted
  - title: Tài liệu Python: bisect tìm kiếm nhị phân (tiếng Anh)
    url: https://docs.python.org/3/library/bisect.html
---
## Điểm chính

- `sorted(dữ_liệu)` trả về **danh sách mới** đã sắp xếp; `lst.sort()` sắp xếp trực tiếp danh sách gốc và trả về `None`.
- `reverse=True` sắp xếp từ lớn đến nhỏ.
- `key=` chọn tiêu chí: `sorted(words, key=len)` theo độ dài; `key=lambda p: p[1]` theo giá trị thứ 2 của mỗi phần tử.
- Nhiều tiêu chí: `key=lambda p: (-p[1], p[0])` xếp theo giá trị thứ 2 từ lớn đến nhỏ, nếu bằng nhau thì theo giá trị thứ 1 từ nhỏ đến lớn.
- Tìm kiếm tuần tự: so sánh lần lượt từ đầu, tìm thấy thì dừng. `x in lst` và `lst.index(x)` cũng làm như vậy.
- Tìm kiếm nhị phân: khi dữ liệu **đã sắp xếp**, mỗi lần xem phần tử ở giữa rồi thu hẹp phạm vi còn một nửa.

## Ví dụ

```python
cities = [("Đài Trung", 285), ("Cơ Long", 36), ("Cao Hùng", 273)]
by_people = sorted(cities, key=lambda c: c[1], reverse=True)
print([name for name, _ in by_people])   # ['Đài Trung', 'Cao Hùng', 'Cơ Long']
print(sorted("dcab"))                    # ['a', 'b', 'c', 'd']
```

## Lỗi thường gặp

- `lst = lst.sort()` làm lst thành `None`.
- Sắp xếp số ở dạng chuỗi: `sorted(["10", "9"])` là `['10', '9']` (so theo ký tự), phải đổi thành số trước.
- Cập nhật sai biên trái hoặc biên phải khi tìm nhị phân (không +1 hoặc -1 cho `mid`) gây ra vòng lặp vô hạn.

## Tự kiểm tra

1. `sorted([3, 1, 2], reverse=True)` là gì?
2. Vì sao phải sắp xếp dữ liệu trước khi tìm kiếm nhị phân?
