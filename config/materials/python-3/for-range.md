---
title: for 迴圈與 range
summary: for 依序取出每一個值重複執行；range(a, b) 從 a 開始、不包含 b，range(a, b, step) 可以指定間隔。
links:
  - title: Python 官方教學：for 陳述式
    url: https://docs.python.org/zh-tw/3/tutorial/controlflow.html#for-statements
  - title: Python 官方教學：range() 函式
    url: https://docs.python.org/zh-tw/3/tutorial/controlflow.html#the-range-function
---
## 重點

- `for 變數 in 一串東西:` 會依序把每一個值放進變數，各執行一次縮排裡的程式。
- `range(5)` 產生 0, 1, 2, 3, 4（5 個數，**不含 5**）。
- `range(a, b)` 從 a 到 b-1；`range(a, b, step)` 每次加 step，step 可以是負數（倒數）。
- 想要「重複 n 次」就寫 `for i in range(n):`。
- 也可以直接走訪字串或串列：`for ch in "abc":`。

## 範例

```python
for i in range(3):
    print("第", i, "次")        # i 是 0、1、2
for k in range(10, 0, -3):
    print(k, end=" ")          # 10 7 4 1
```

## 常見錯誤

- 想從 1 跑到 n，寫成 `range(n)`：會是 0 到 n-1。要包含 n 就寫 `range(1, n + 1)`。
- 倒數時忘了把 step 寫成負數，`range(10, 0)` 一次都不會執行。
- 迴圈裡的程式沒有縮排，只執行了一次。

## 自我檢查

1. `range(2, 11, 2)` 會產生哪些數？
2. 想要印出 5, 4, 3, 2, 1，range 要怎麼寫？
