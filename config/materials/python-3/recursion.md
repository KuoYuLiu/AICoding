---
title: 遞迴
summary: 函式呼叫自己去解一個更小的同類問題；一定要有不再呼叫自己的停止條件（base case），每次呼叫都要更接近它。
links:
  - title: Python 官方教學：定義函式
    url: https://docs.python.org/zh-tw/3/tutorial/controlflow.html#defining-functions
  - title: Python Tutor：逐步看遞迴怎麼執行（英文介面）
    url: https://pythontutor.com/visualize.html
---
## 重點

- 遞迴的兩個部分：
  1. **停止條件**：問題小到可以直接回答時，直接 `return`。
  2. **遞迴步驟**：把問題縮小一點，呼叫自己，再用它的結果組出答案。
- 想遞迴時問自己：「如果小一號的問題已經有答案，我要怎麼用它得到現在的答案？」
- 每次呼叫都有自己的一份參數和變數，結果一層一層往回傳。
- 沒有停止條件或沒有越來越小，會出現 `RecursionError: maximum recursion depth exceeded`。

## 範例

```python
def countdown(n):
    if n == 0:            # 停止條件
        print("發射！")
        return
    print(n)
    countdown(n - 1)      # 問題變小

countdown(3)              # 3 2 1 發射！
```

## 常見錯誤

- 停止條件寫錯或漏掉某些情況（例如只檢查 `n == 0`，但 n 可能變成負數）。
- 呼叫自己時忘了 `return` 它的結果，上一層拿到 `None`。
- 每次呼叫參數沒有變小，永遠停不下來。

## 自我檢查

1. 把範例的 `countdown(n - 1)` 改成 `countdown(n)` 會發生什麼事？
2. 你的遞迴函式，停止條件是什麼？每一次呼叫，問題怎麼變小？
