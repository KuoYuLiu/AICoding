---
title: Từ điển dict
summary: dict dùng "khóa" để tra "giá trị"; có thể thêm, sửa, kiểm tra khóa và dùng items() để duyệt cả khóa lẫn giá trị, thường dùng để đếm.
links:
  - title: Hướng dẫn Python: từ điển (tiếng Anh)
    url: https://docs.python.org/3/tutorial/datastructures.html#dictionaries
  - title: Hướng dẫn Python: kỹ thuật lặp (tiếng Anh)
    url: https://docs.python.org/3/tutorial/datastructures.html#looping-techniques
  - title: Tài liệu Python: kiểu ánh xạ dict (tiếng Anh)
    url: https://docs.python.org/3/library/stdtypes.html#typesmapping
---
## Điểm chính

- Tạo từ điển: `stock = {"bút": 12, "thước": 5}`, từ điển rỗng là `{}`.
- Tra giá trị `stock["bút"]`; thêm hoặc sửa `stock["tẩy"] = 8`.
- Khi khóa không tồn tại, `stock["keo"]` báo `KeyError`; hãy kiểm tra trước bằng `"keo" in stock`, hoặc dùng `stock.get("keo", 0)`.
- Duyệt: `for key in d:` lấy khóa; `for key, value in d.items():` lấy cả khóa và giá trị.
- Cách viết để đếm: `counts[x] = counts.get(x, 0) + 1`.
- Từ điển nhớ thứ tự thêm vào; muốn theo thứ tự khóa thì dùng `sorted(d)`.

## Ví dụ

```python
votes = ["mèo", "chó", "mèo", "thỏ", "mèo"]
counts = {}
for v in votes:
    counts[v] = counts.get(v, 0) + 1
for animal, n in counts.items():
    print(animal, n)      # mèo 3 / chó 1 / thỏ 1
```

## Lỗi thường gặp

- Lấy giá trị bằng khóa không tồn tại, báo `KeyError`.
- Muốn dùng giá trị để tìm khóa: từ điển chỉ tra được bằng khóa, muốn tra ngược phải tự duyệt.
- Danh sách không thể làm khóa (báo `TypeError: unhashable type`), có thể dùng tuple.

## Tự kiểm tra

1. `{"a": 1}.get("b", 0)` cho kết quả gì?
2. Khi duyệt từ điển, muốn lấy cả khóa và giá trị thì gọi phương thức nào?
