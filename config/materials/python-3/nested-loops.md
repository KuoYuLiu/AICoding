---
title: 巢狀迴圈
summary: 迴圈裡再放迴圈：外層每走一步，內層都會從頭完整跑完一次；常用來處理「每一列的每一格」。
links:
  - title: Python 官方教學：for 陳述式
    url: https://docs.python.org/zh-tw/3/tutorial/controlflow.html#for-statements
  - title: Python Tutor：逐步看程式執行（英文介面）
    url: https://pythontutor.com/visualize.html
---
## 重點

- 外層 `for i in range(3)`、內層 `for j in range(4)`：內層的程式總共執行 3 × 4 = 12 次。
- 內層的範圍可以依外層變數改變，例如 `range(i + 1)`，就能畫出三角形。
- 一列印完再換行：內層用 `print(..., end="")` 不換行，內層結束後（外層的縮排位置）再 `print()`。
- 內外層用不同的變數名稱（例如 i、j），不要重複。

## 範例

```python
for row in range(1, 4):
    for col in range(row):
        print("#", end="")
    print()
# 印出：
# #
# ##
# ###
```

## 常見錯誤

- 換行的 `print()` 縮排錯層：放在內層會每格換行，放在外層之外只換一次。
- 內外層用同一個變數名稱，互相蓋掉。
- 內層需要重新計算的變數（例如每列的小計）要在外層裡、內層之前重設。

## 自我檢查

1. 外層跑 5 次、內層跑 `range(row)`（row 從 1 到 5），內層總共執行幾次？
2. 範例想改成每列印 3 個 #，要改哪裡？
