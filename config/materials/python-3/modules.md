---
title: 模組與匯入
summary: 用 import 使用標準函式庫的現成功能（例如 math）；import math 要寫 math.sqrt，from math import sqrt 可直接寫 sqrt。
links:
  - title: Python 官方教學：模組
    url: https://docs.python.org/zh-tw/3/tutorial/modules.html
  - title: Python 官方文件：math 數學函式
    url: https://docs.python.org/zh-tw/3/library/math.html
  - title: Python 官方文件：標準函式庫總覽
    url: https://docs.python.org/zh-tw/3/library/index.html
---
## 重點

- `import math` 之後用 `math.名稱`：`math.sqrt(16)`、`math.pi`、`math.ceil(2.1)`。
- `from math import sqrt, pi` 之後可以直接寫 `sqrt(16)`。
- `import` 通常寫在檔案最上面。
- 常用的標準模組：`math`（數學）、`random`（亂數）、`statistics`（平均、中位數）、`collections`（`Counter` 計數）。
- 評測環境只有標準函式庫，不能用需要另外安裝的套件。

## 範例

```python
import math
from statistics import mean

print(math.ceil(7 / 2))      # 4（無條件進位）
print(math.gcd(12, 18))      # 6（最大公因數）
print(mean([2, 4, 9]))       # 5
```

## 常見錯誤

- `import math` 後直接寫 `sqrt(9)`，出現 `NameError`。
- 檔案取名為 `math.py` 或 `random.py`，會蓋掉標準模組。
- `math.sqrt` 回傳 float：`math.sqrt(16)` 是 `4.0`，需要整數時要轉型。

## 自我檢查

1. 用 `from math import floor` 之後，要怎麼呼叫 floor？
2. `math.ceil` 和 `math.floor` 差在哪裡？
