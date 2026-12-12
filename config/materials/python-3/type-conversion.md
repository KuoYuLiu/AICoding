---
title: 型別與轉型
summary: 資料有 int、float、str 等型別；用 int()、float()、str() 互相轉換，型別不同的值不能直接混著運算。
links:
  - title: Python 官方文件：數值型別 int、float
    url: https://docs.python.org/zh-tw/3/library/stdtypes.html#numeric-types-int-float-complex
  - title: Python 官方文件：內建函式 int()
    url: https://docs.python.org/zh-tw/3/library/functions.html#int
  - title: Python 官方文件：內建函式 float()
    url: https://docs.python.org/zh-tw/3/library/functions.html#float
---
## 重點

| 型別 | 例子 | 用途 |
| --- | --- | --- |
| `int` | `7`、`-3` | 整數 |
| `float` | `3.14`、`2.0` | 有小數的數 |
| `str` | `"hello"`、`"42"` | 文字 |
| `bool` | `True`、`False` | 真假 |

- `type(x)` 可以看 x 是什麼型別。
- `int("42")` 把字串變整數，`float("2.5")` 變小數，`str(42)` 把數字變字串。
- `int(3.9)` 會**直接去掉小數**得到 3，不是四捨五入。
- 一行多個數字常寫成 `a, b = map(int, input().split())`：`map` 會對每一個值都做 `int()`。

## 範例

```python
age_text = "18"
age = int(age_text)
print(age + 1)           # 19
print("明年 " + str(age + 1) + " 歲")
print(int(7.8), float(3))  # 7 3.0
```

## 常見錯誤

- `int("3.5")` 會出現 `ValueError`：字串裡有小數點要先用 `float()`。
- 字串和數字直接相加：`"分數：" + 90` 會出現 `TypeError`，要用 `str(90)` 或 f-string。
- 把結果印成 `5.0`，題目卻要整數 `5`：檢查是不是用了 `/` 或 `float()`。

## 自我檢查

1. `int("8") + int("2")` 和 `"8" + "2"` 的結果分別是什麼？
2. 想讀入一個可能有小數的數字，要用哪個函式轉型？
