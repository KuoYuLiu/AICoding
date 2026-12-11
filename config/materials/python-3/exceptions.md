---
title: 例外處理
summary: 用 try／except 接住執行時可能發生的錯誤（例如 ValueError、ZeroDivisionError），讓程式不會當掉並做出適當處理。
links:
  - title: Python 官方教學：處理例外
    url: https://docs.python.org/zh-tw/3/tutorial/errors.html#handling-exceptions
  - title: Python 官方教學：引發例外
    url: https://docs.python.org/zh-tw/3/tutorial/errors.html#raising-exceptions
  - title: Python 官方文件：內建例外
    url: https://docs.python.org/zh-tw/3/library/exceptions.html
---
## 重點

- `try:` 裡放可能出錯的程式；出錯時跳到對應的 `except 錯誤種類:` 處理，不會讓程式當掉。
- 指定錯誤種類（`except ValueError:`），不要只寫 `except:` 把所有錯誤都吃掉，否則真正的錯誤會被藏起來。
- 可以接多種：`except (ValueError, ZeroDivisionError):`。
- `else:` 沒出錯時執行；`finally:` 不論如何都會執行。
- `raise ValueError("說明")` 自己丟出錯誤。

## 範例

```python
text = "12a"
try:
    n = int(text)
    print(100 / n)
except ValueError:
    print("不是整數")
except ZeroDivisionError:
    print("不能除以 0")
```

## 常見錯誤

- `try` 包了太多程式，看不出到底是哪一行出錯。
- 錯誤種類寫錯，該接的錯誤沒接到，程式還是當掉。
- 在 except 裡什麼都不做（`pass`），讓錯誤悄悄消失。

## 自我檢查

1. 範例中 `text = "0"` 時會印出什麼？
2. 為什麼最好寫 `except ValueError:` 而不是只寫 `except:`？
