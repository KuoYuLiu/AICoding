## 題目敘述

讀入一行密鑰 key 與 n 行文字，把文字寫進 `plain.txt`。接著讀檔，把每個字元與 key 的對應字元（循環使用）做 XOR 後，以二進位寫入 `backup.bin`。最後讀回 `backup.bin` 再 XOR 一次解密，印出解密後的內容，並印出 `backup.bin` 的位元組數與 `match` 或 `mismatch`（解密結果是否與 plain.txt 相同）。

## 輸入說明

第一行 key（不含空白，長度 1–20），第二行 n（1 ≤ n ≤ 20），接著 n 行文字（每行 ≤ 100 字元）。

## 輸出說明

n + 2 行。
