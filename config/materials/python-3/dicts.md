---
title: 字典 dict
summary: dict 用「鍵」查「值」；可以新增、修改、檢查鍵是否存在，並用 items() 同時走訪鍵和值，常用來計數。
links:
  - title: Python 官方教學：字典
    url: https://docs.python.org/zh-tw/3/tutorial/datastructures.html#dictionaries
  - title: Python 官方教學：迴圈技巧
    url: https://docs.python.org/zh-tw/3/tutorial/datastructures.html#looping-techniques
  - title: Python 官方文件：對映型別 dict
    url: https://docs.python.org/zh-tw/3/library/stdtypes.html#mapping-types-dict
---
## 重點

- 建立：`stock = {"筆": 12, "尺": 5}`，空字典 `{}`。
- 查值 `stock["筆"]`；新增或修改 `stock["橡皮擦"] = 8`。
- 鍵不存在時 `stock["膠水"]` 會出現 `KeyError`；先用 `"膠水" in stock` 檢查，或用 `stock.get("膠水", 0)`。
- 走訪：`for key in d:` 拿鍵；`for key, value in d.items():` 同時拿鍵和值。
- 計數的寫法：`counts[x] = counts.get(x, 0) + 1`。
- 字典會記住加入的順序；要依鍵排序用 `sorted(d)`。

## 範例

```python
votes = ["貓", "狗", "貓", "兔", "貓"]
counts = {}
for v in votes:
    counts[v] = counts.get(v, 0) + 1
for animal, n in counts.items():
    print(animal, n)      # 貓 3／狗 1／兔 1
```

## 常見錯誤

- 用不存在的鍵直接取值，出現 `KeyError`。
- 想用值去查鍵：字典只能用鍵查值，反查要自己走訪。
- 串列不能當鍵（會出現 `TypeError: unhashable type`），可以改用 tuple。

## 自我檢查

1. `{"a": 1}.get("b", 0)` 會得到什麼？
2. 走訪字典時要同時拿到鍵和值，要呼叫哪個方法？
