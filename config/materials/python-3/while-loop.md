---
title: while 迴圈
summary: while 在條件成立時一直重複；迴圈裡一定要有讓條件最後變成不成立的改變，否則會無限迴圈。
links:
  - title: Python 官方教學：初探程式設計（while 迴圈）
    url: https://docs.python.org/zh-tw/3/tutorial/introduction.html#first-steps-towards-programming
  - title: Python 官方教學：break 與 continue
    url: https://docs.python.org/zh-tw/3/tutorial/controlflow.html#break-and-continue-statements
---
## 重點

- `while 條件:` 每一輪開始前先檢查條件，成立才執行一輪，不成立就離開。
- 適合「不知道要重複幾次，只知道什麼時候停」的情況，例如一直讀到某個結束記號。
- 迴圈裡要改變條件用到的變數，否則條件永遠成立，程式停不下來（評測會顯示執行超時）。
- `break` 立刻跳出迴圈；`continue` 跳過這一輪剩下的程式，回到條件檢查。

## 範例

```python
battery = 100
while battery > 20:
    battery -= 30
    print("剩下", battery)
print("請充電")
```

## 常見錯誤

- 忘了更新變數（上例少了 `battery -= 30`），變成無限迴圈。
- 條件寫成 `>=` 還是 `>` 差一輪，結果多算或少算一次。
- 用 `while True:` 卻沒有 `break` 的出口。

## 自我檢查

1. 上面的範例總共會印出幾行「剩下 …」？
2. 什麼情況用 while 比 for 自然？
