---
title: 讀取輸入 input
summary: input() 讀入一整行並回傳字串；要當數字用必須先轉型，一行有多個值時用 split() 拆開。
links:
  - title: Python 官方文件：內建函式 input()
    url: https://docs.python.org/zh-tw/3/library/functions.html#input
  - title: Python 官方文件：字串方法 str.split()
    url: https://docs.python.org/zh-tw/3/library/stdtypes.html#str.split
---
## 重點

- `input()` 每呼叫一次就讀**一行**，讀到的一定是**字串**（就算使用者輸入的是數字）。
- 評測系統會把測資一行一行送進來，所以題目說「第一行…第二行…」就呼叫幾次 `input()`。
- 解題時不要在 `input()` 裡放提示文字，例如 `input("請輸入：")`，提示文字會被印出來，讓輸出多出內容。
- 一行裡有好幾個值（用空白隔開）時，用 `input().split()` 拆成字串串列。

## 範例

```python
city = input()                 # 讀入一行，例如 Taipei
words = input().split()        # 讀入 "red green blue" 變成 ['red', 'green', 'blue']
print(city, len(words))
```

## 常見錯誤

- 直接拿 `input()` 的結果做加法：`"3" + "4"` 會得到 `"34"`，不是 7。
- 一行有兩個數字卻呼叫兩次 `input()`，第二次會讀到下一行，甚至沒有資料而出現 `EOFError`。
- 輸入前後可能有多餘空白，可用 `strip()` 去掉。

## 自我檢查

1. 輸入 `12` 之後，`input() * 2` 會得到什麼？為什麼？
2. 一行輸入 `3 5`，要怎麼拿到兩個分開的值？
