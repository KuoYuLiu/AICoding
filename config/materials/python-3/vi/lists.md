---
title: Danh sách list
summary: list lưu nhiều giá trị dưới một tên; lấy giá trị bằng chỉ số, thêm bằng append, tính độ dài bằng len và duyệt từng phần tử bằng for.
links:
  - title: Hướng dẫn Python: danh sách (tiếng Anh)
    url: https://docs.python.org/3/tutorial/introduction.html#lists
  - title: Hướng dẫn Python: tìm hiểu thêm về danh sách (tiếng Anh)
    url: https://docs.python.org/3/tutorial/datastructures.html#more-on-lists
---
## Điểm chính

- Tạo danh sách: `nums = [3, 1, 4]`, danh sách rỗng là `[]`.
- Chỉ số và lát cắt giống như chuỗi: `nums[0]`, `nums[-1]`, `nums[1:3]`.
- Danh sách có thể sửa: `nums[0] = 10`, `nums.append(5)` (thêm vào cuối), `nums.pop()` (bỏ phần tử cuối).
- `len(nums)`, `sum(nums)`, `max(nums)`, `min(nums)` rất hay dùng.
- Duyệt: `for x in nums:` lấy giá trị; khi cần vị trí thì dùng `for i in range(len(nums)):` hoặc `for i, x in enumerate(nums):`.
- Đọc nhiều số nguyên trên một dòng: `nums = list(map(int, input().split()))`.

## Ví dụ

```python
fruits = ["táo", "chuối"]
fruits.append("xoài")
fruits[1] = "nho"
for i, name in enumerate(fruits):
    print(i, name)
print(len(fruits))   # 3
```

## Lỗi thường gặp

- Chỉ số vượt quá phạm vi: danh sách có độ dài 3 thì phần tử cuối là `[2]`.
- `nums = nums.append(5)` làm nums thành `None`: `append` sửa trực tiếp danh sách, không trả về danh sách mới.
- Vừa duyệt vừa xóa phần tử sẽ bỏ sót một số giá trị, có thể tạo danh sách mới thay thế.

## Tự kiểm tra

1. `[5, 6, 7][-2]` bằng bao nhiêu?
2. Bắt đầu từ danh sách rỗng, muốn thêm lần lượt từng giá trị đọc được thì dùng phương thức nào?
