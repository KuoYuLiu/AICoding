---
title: 繼承
summary: 子類別繼承父類別的屬性與方法，可以覆寫（重新定義）方法，並用 super() 呼叫父類別的版本。
links:
  - title: Python 官方教學：繼承
    url: https://docs.python.org/zh-tw/3/tutorial/classes.html#inheritance
  - title: Python 官方文件：內建函式 super()
    url: https://docs.python.org/zh-tw/3/library/functions.html#super
---
## 重點

- `class 子類別(父類別):` 子類別自動擁有父類別的方法。
- 子類別定義同名方法就是**覆寫**，呼叫時用子類別的版本。
- `super().__init__(...)` 讓父類別先設定好共同的屬性，子類別再加自己的。
- `isinstance(物件, 類別)` 檢查物件是不是某個類別（或它的子類別）。
- 繼承適合「是一種」的關係：電動車**是一種**車。

## 範例

```python
class Vehicle:
    def __init__(self, name):
        self.name = name
    def describe(self):
        return self.name + " 可以移動"

class Boat(Vehicle):
    def describe(self):
        return super().describe() + "，而且在水上"

print(Boat("小船").describe())   # 小船 可以移動，而且在水上
```

## 常見錯誤

- 子類別寫了自己的 `__init__`，卻忘了呼叫 `super().__init__(...)`，父類別的屬性不存在。
- 覆寫時方法名稱拼錯，結果呼叫到父類別的版本。
- 用繼承表示「有一個」的關係（例如車子「有」輪子），這種情況通常用屬性比較適合。

## 自我檢查

1. 如果 Boat 沒有定義 describe，`Boat("小船").describe()` 會得到什麼？
2. 什麼時候需要在子類別的 `__init__` 裡呼叫 `super().__init__()`？
