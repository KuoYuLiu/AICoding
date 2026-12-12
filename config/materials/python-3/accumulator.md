---
title: 累加與計數
summary: 在迴圈前設定初始值，在迴圈裡一步步加上去或數一數；初始值放的位置和起始數值決定結果對不對。
links:
  - title: Python 官方教學：for 陳述式
    url: https://docs.python.org/zh-tw/3/tutorial/controlflow.html#for-statements
  - title: Python 官方文件：內建函式 sum()
    url: https://docs.python.org/zh-tw/3/library/functions.html#sum
---
## 重點

- 累加三步驟：**迴圈前**設初始值 → **迴圈裡**更新 → **迴圈後**使用結果。
- 加總的初始值通常是 0；連乘的初始值是 1；找最大值可以先放第一個值。
- 計數：符合條件時 `count += 1`。
- 初始值如果寫在迴圈裡面，每一輪都會被重設，最後只剩最後一輪的值。

## 範例

```python
scores = [70, 85, 92, 58]
passed = 0
for s in scores:
    if s >= 60:
        passed += 1
print("及格人數：", passed)   # 3
```

## 常見錯誤

- 把 `passed = 0` 放進迴圈裡，結果永遠是 0 或 1。
- 連乘的初始值寫成 0，結果永遠是 0。
- 在迴圈裡就印出結果，印了很多行。題目只要最後的答案時，`print` 放在迴圈外面（不縮排）。

## 自我檢查

1. 想算出一串數字的乘積，變數的初始值應該是多少？
2. 範例中如果把 `print` 縮排到 for 裡面，輸出會變成什麼樣子？
