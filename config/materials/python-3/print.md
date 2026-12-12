---
title: 輸出 print
summary: print 把值印到螢幕；多個值之間預設空一格、印完會換行，可用 sep 與 end 改變。
links:
  - title: Python 官方教學：初探程式設計（print 的用法）
    url: https://docs.python.org/zh-tw/3/tutorial/introduction.html#first-steps-towards-programming
  - title: Python 官方文件：內建函式 print()
    url: https://docs.python.org/zh-tw/3/library/functions.html#print
---
## 重點

- `print(值)` 會把值印出來，印完自動換行。
- 一次印多個值用逗號隔開：`print(a, b)`，值和值之間預設會空**一格**。
- `sep` 決定值和值之間放什麼，`end` 決定印完最後放什麼（預設是換行 `\n`）。
- 字串要加引號；沒加引號的是變數名稱，會印出變數裡的值。

## 範例

```python
name = "小明"
print("你好", name)             # 你好 小明
print("2026", "12", "31", sep="/")  # 2026/12/31
print("載入中", end="...")
print("完成")                   # 載入中...完成
```

## 常見錯誤

- 題目要求的輸出沒有空格，卻用 `print(a, b)`，結果多了一格。可以改用 `sep=""` 或先把字串接起來。
- 多印了提示文字，例如 `print("答案是", x)`。評測只比對題目要求的內容，多出來的字會被判錯。
- 把 `print` 寫成 `Print`：Python 大小寫有差別。

## 自我檢查

1. `print("A", "B", sep="-")` 會印出什麼？
2. 想讓兩次 `print` 的結果印在同一行，要改哪個參數？
