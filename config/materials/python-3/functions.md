---
title: 函式 def
summary: 用 def 把一段程式包成有名字的函式，透過參數接收資料、用 return 把結果交回給呼叫的地方。
links:
  - title: Python 官方教學：定義函式
    url: https://docs.python.org/zh-tw/3/tutorial/controlflow.html#defining-functions
  - title: Python 官方教學：預設引數值
    url: https://docs.python.org/zh-tw/3/tutorial/controlflow.html#default-argument-values
---
## 重點

- 定義：`def 名稱(參數):`，下面縮排的是函式內容。定義時不會執行，**呼叫**時才執行。
- `return 值` 把結果交回去並結束函式；沒有 return 的函式回傳 `None`。
- `print` 是印到螢幕，`return` 是把值交給呼叫者，兩者不一樣。
- 函式裡建立的變數只在函式裡有效（區域變數）；需要的資料用參數傳進來。
- 參數可以有預設值：`def greet(name, times=1):`。

## 範例

```python
def area(width, height):
    return width * height

room = area(4, 3)
print(room, area(2, 5))   # 12 10
```

## 常見錯誤

- 函式裡用 `print` 印出結果，卻在外面拿它的回傳值來計算，得到 `None`。
- 呼叫時參數個數不對，出現 `TypeError: missing 1 required positional argument`。
- 先呼叫、後定義：函式要在呼叫之前定義好。
- `return` 寫在迴圈裡，第一輪就結束函式。

## 自我檢查

1. 一個只有 `print(x * 2)`、沒有 return 的函式，呼叫結果存進變數後，變數裡是什麼？
2. 函式裡的變數，能在函式外面直接使用嗎？
