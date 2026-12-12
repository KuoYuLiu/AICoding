---
title: 條件判斷 if
summary: if／elif／else 依條件只走其中一條路；縮排決定哪些程式屬於哪個分支，條件由上往下檢查。
links:
  - title: Python 官方教學：if 陳述式
    url: https://docs.python.org/zh-tw/3/tutorial/controlflow.html#if-statements
---
## 重點

- 寫法：`if 條件:` 後面接冒號，下一行**縮排**（通常 4 個空白）的程式才屬於這個分支。
- `elif` 是「否則如果」，`else` 是「以上都不成立」。整組 if／elif／else 只會執行**其中一個**分支。
- 條件由上往下檢查，第一個成立的就執行，後面的不再檢查。所以範圍判斷要注意順序。
- 不同的 `if` 是各自獨立的判斷；`elif` 才會和前面的條件互斥。

## 範例

```python
speed = 72
if speed > 100:
    print("太快了")
elif speed >= 60:
    print("正常")
else:
    print("偏慢")
```

## 常見錯誤

- 忘了冒號或縮排不一致，出現 `SyntaxError` 或 `IndentationError`。
- 把範圍判斷的順序寫反：先檢查 `>= 60` 再檢查 `>= 90`，90 分的人會先被第一個條件接走。
- 該用 `elif` 卻寫了好幾個 `if`，一個值同時符合多個條件時會印出好幾行。

## 自我檢查

1. 上面的範例如果 `speed = 100`，會印出什麼？
2. 連續寫兩個 `if` 和寫 `if`＋`elif`，差別在哪裡？
