---
title: 變數與指定
summary: 變數是存放值的名字；= 是「把右邊算好的值存進左邊的名字」，不是數學的等於。
links:
  - title: Python 官方教學：把 Python 當計算機用（變數）
    url: https://docs.python.org/zh-tw/3/tutorial/introduction.html#numbers
  - title: Python 官方教學：初探程式設計（多重指定）
    url: https://docs.python.org/zh-tw/3/tutorial/introduction.html#first-steps-towards-programming
---
## 重點

- `x = 5` 的意思是「把 5 存進名字 x」。先算右邊，再存到左邊。
- 同一個變數可以重新指定，新的值會蓋掉舊的值。
- `x = x + 1` 是「拿 x 現在的值加 1，再存回 x」，在程式裡很常見。
- 變數名稱可以用英文字母、數字和底線，不能用數字開頭，大小寫不同。取有意義的名字（例如 `price`、`count`）比 `a`、`b` 好讀。
- 一次指定多個：`a, b = 1, 2`；交換兩個變數：`a, b = b, a`。

## 範例

```python
apples = 3
apples = apples + 2   # 先算 3 + 2，再存回 apples
print(apples)         # 5
left, right = "左", "右"
left, right = right, left
print(left, right)    # 右 左
```

## 常見錯誤

- 還沒指定就使用變數，出現 `NameError: name 'x' is not defined`。
- 名稱拼錯（`total` 寫成 `totla`），Python 會當成另一個變數。
- 把 `=`（指定）和 `==`（比較是否相等）搞混。

## 自我檢查

1. 執行 `n = 4`、`n = n * 2`、`n = n - 1` 之後，n 是多少？
2. 不用第三個變數，怎麼交換 `a` 和 `b` 的值？
