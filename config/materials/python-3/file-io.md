---
title: 檔案讀寫
summary: 用 with open(檔名, 模式) 開檔；"r" 讀、"w" 覆寫、"a" 附加，可以逐行讀取、用 write 寫入，離開 with 會自動關檔。
links:
  - title: Python 官方教學：讀寫檔案
    url: https://docs.python.org/zh-tw/3/tutorial/inputoutput.html#reading-and-writing-files
  - title: Python 官方教學：檔案物件的方法
    url: https://docs.python.org/zh-tw/3/tutorial/inputoutput.html#methods-of-file-objects
  - title: Python 官方文件：內建函式 open()
    url: https://docs.python.org/zh-tw/3/library/functions.html#open
---
## 重點

- `with open("data.txt", "w", encoding="utf-8") as f:`，縮排裡用 f 讀寫；離開 with 自動關檔。
- 模式：`"r"` 讀（預設）、`"w"` 寫（**清空**原內容）、`"a"` 附加到最後。
- 寫入：`f.write("文字\n")`，`write` 不會自動換行，要自己加 `\n`。
- 讀取：`f.read()` 整個讀成字串；`for line in f:` 一行一行讀，每行最後有 `\n`，常搭配 `line.strip()`。
- 檔案要先寫完、關掉，再開一次才讀得到剛寫的內容。

## 範例

```python
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("first\n")
    f.write("second\n")
with open("notes.txt", encoding="utf-8") as f:
    for line in f:
        print(line.strip().upper())
```

## 常見錯誤

- 用 `"w"` 開一個已經有資料的檔，原本的內容被清掉了。
- 寫入時忘了 `\n`，全部黏在同一行。
- 讀進來的每一行帶著 `\n`，直接印出會多一個空行。
- 讀不存在的檔案出現 `FileNotFoundError`。

## 自我檢查

1. 想在檔案最後面加一行、不刪掉原本的內容，要用哪個模式？
2. 為什麼逐行讀取時常會寫 `line.strip()`？
