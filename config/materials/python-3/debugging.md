---
title: 除錯與邊界情況
summary: 看懂錯誤訊息的種類與行號、用 print 觀察變數，並主動測試 0、負數、空輸入、最大值等特殊情況。
links:
  - title: Python 官方教學：錯誤和例外
    url: https://docs.python.org/zh-tw/3/tutorial/errors.html
  - title: Python 官方文件：內建例外
    url: https://docs.python.org/zh-tw/3/library/exceptions.html
  - title: Python Tutor：逐步看程式執行（英文介面）
    url: https://pythontutor.com/visualize.html
---
## 重點

- 錯誤訊息從**最後一行**看起：冒號前是錯誤種類，後面是說明；上面的 `line 數字` 是出錯的行號。
- 常見錯誤種類：
  - `SyntaxError`／`IndentationError`：寫法或縮排不對，程式還沒開始執行。
  - `NameError`：用了沒定義（或拼錯）的名字。
  - `TypeError`：型別不能這樣用，例如字串加數字。
  - `ValueError`：值的內容不對，例如 `int("abc")`。
  - `IndexError`／`KeyError`：索引或鍵不存在。
  - `ZeroDivisionError`：除以 0。
- 用 `print` 印出中間的變數，看看哪一步和你預期的不一樣（交卷前記得拿掉）。
- 範例過了不代表全對。自己試：最小的值、0、負數、只有一筆資料、全部一樣、很大的數。

## 範例

```python
data = [4, 8, 15]
total = 0
for x in data:
    total += x
    print("目前 x =", x, "total =", total)   # 除錯用，找到問題後刪掉
```

## 常見錯誤

- 只看第一行錯誤訊息就猜，沒有看最後一行的錯誤種類。
- 除錯用的 `print` 忘了刪，輸出多了內容而被判錯。
- 範例通過就以為完成，沒有想過特殊情況。

## 自我檢查

1. 看到 `ValueError: invalid literal for int() with base 10: '3.5'`，你會先檢查哪一行、哪個值？
2. 你的程式在輸入是 0 或只有一筆資料時，會印出什麼？
