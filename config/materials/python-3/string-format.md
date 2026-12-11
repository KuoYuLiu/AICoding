---
title: 格式化輸出
summary: 用 f-string 把變數放進字串，並用格式規格控制小數位數、寬度與對齊，例如 f"{x:.2f}"。
links:
  - title: Python 官方教學：格式化的字串字面值（f-string）
    url: https://docs.python.org/zh-tw/3/tutorial/inputoutput.html#formatted-string-literals
  - title: Python 官方文件：格式規格迷你語言
    url: https://docs.python.org/zh-tw/3/library/string.html#formatspec
---
## 重點

- 在字串前面加 `f`，大括號裡放變數或算式：`f"總共 {count} 個"`。
- 冒號後面寫格式：
  - `{x:.2f}`：四捨五入到小數 2 位（一定印出 2 位，例如 `3.10`）。
  - `{n:5}`：至少佔 5 格寬；`{s:>5}` 靠右、`{s:<5}` 靠左、`{s:^5}` 置中。
  - `{n:05}`：不足 5 位前面補 0。
  - `{n:,}`：每三位加逗號。
- `round(x, 2)` 只是把數字變成 2 位小數，印出來可能是 `3.1`，不一定有兩位；要固定位數用格式。

## 範例

```python
price = 12.5
item = "茶"
print(f"{item} 的價格是 {price:.2f} 元")  # 茶 的價格是 12.50 元
print(f"[{item:>4}]")                     # [   茶]
print(f"{7:03}")                          # 007
```

## 常見錯誤

- 忘了在字串前加 `f`，結果直接印出 `{price}`。
- 題目要求小數 1 位卻印出很多位：用 `:.1f`。
- 冒號放錯位置：是 `{x:.2f}`，不是 `{x.2f}`。

## 自我檢查

1. `f"{3.14159:.3f}"` 會得到什麼？
2. 想讓數字靠右對齊並佔 6 格，格式要怎麼寫？
