## 題目敘述

讀入 n 個整數，用 `DataOutputStream.writeInt` 以二進位方式（每個 4 位元組）存進 `data.bin`，再用 `DataInputStream.readInt` 讀回。印出檔案大小（位元組，`new File(...).length()`）與讀回的最大值。

## 輸入說明

第一行 n（1 ≤ n ≤ 1000），第二行 n 個整數（32 位元範圍）。

## 輸出說明

兩行。
