---
title: 類別與物件
summary: 用 class 定義自己的型別；__init__ 在建立物件時設定屬性，方法的第一個參數 self 代表物件本身，同一個類別可以建立多個物件。
links:
  - title: Python 官方教學：初見類別
    url: https://docs.python.org/zh-tw/3/tutorial/classes.html#a-first-look-at-classes
  - title: Python 官方教學：類別與實例變數
    url: https://docs.python.org/zh-tw/3/tutorial/classes.html#class-and-instance-variables
---
## 重點

- 類別是設計圖，物件（實例）是照設計圖做出來的東西：`c = Counter()`。
- `__init__(self, ...)` 在建立物件時自動執行，用 `self.屬性 = 值` 存資料。
- 方法就是寫在類別裡的函式，第一個參數一定是 `self`；呼叫時寫 `物件.方法()`，self 會自動帶入。
- 每個物件有自己的一份屬性，互不影響。
- 定義 `__str__` 可以決定 `print(物件)` 印出什麼。

## 範例

```python
class Lamp:
    def __init__(self, room):
        self.room = room
        self.on = False

    def toggle(self):
        self.on = not self.on

desk = Lamp("書房")
desk.toggle()
print(desk.room, desk.on)   # 書房 True
```

## 常見錯誤

- 方法忘了寫 `self` 參數，呼叫時出現 `TypeError`。
- 在方法裡寫 `on = True` 而不是 `self.on = True`，只改到區域變數。
- 把 `__init__` 拼錯（少一個底線），屬性沒有被設定。

## 自我檢查

1. 建立兩個 Lamp，對其中一個呼叫 toggle，另一個的 on 會改變嗎？
2. `self` 代表的是什麼？
