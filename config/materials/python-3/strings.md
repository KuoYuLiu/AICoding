---
title: 字串處理
summary: 字串可以用索引與切片取出一部分，並用 split、strip、join、replace、upper 等方法處理；字串本身不能修改。
links:
  - title: Python 官方教學：文字（字串、索引與切片）
    url: https://docs.python.org/zh-tw/3/tutorial/introduction.html#text
  - title: Python 官方文件：字串方法
    url: https://docs.python.org/zh-tw/3/library/stdtypes.html#string-methods
---
## 重點

- 索引從 0 開始：`s[0]` 是第一個字，`s[-1]` 是最後一個字。
- 切片 `s[a:b]` 取第 a 到 b-1 個字；`s[::-1]` 把字串反過來。
- `len(s)` 是字串長度。
- 常用方法（都會回傳**新字串**，原本的不變）：
  - `s.strip()` 去掉前後空白；`s.split()` 依空白切成串列；`"-".join(list)` 用 - 接起來。
  - `s.upper()`、`s.lower()` 大小寫；`s.replace("a", "b")` 取代；`s.count("a")` 數次數。
- `ch in s` 判斷 s 裡有沒有 ch；`ch.isdigit()`、`ch.isalpha()` 判斷字元種類。

## 範例

```python
word = "Programming"
print(word[0], word[-1])      # P g
print(word[3:7])              # gram
print(word.lower().count("m"))  # 2
parts = "2026-12-31".split("-")
print("/".join(parts))        # 2026/12/31
```

## 常見錯誤

- 想直接改一個字：`s[0] = "A"` 會出現 `TypeError`，要組出新字串。
- 呼叫方法後沒有存起來：`s.upper()` 不會改變 s，要寫 `s = s.upper()`。
- 索引超出範圍出現 `IndexError`：最後一個字是 `s[len(s) - 1]`。

## 自我檢查

1. `"banana"[1:4]` 是什麼？
2. 怎麼把 `"  hi  "` 前後的空白去掉？
