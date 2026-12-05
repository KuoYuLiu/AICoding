## 題目敘述

模擬一個會失敗的網路請求：讀入 n 次嘗試的結果（`ok`、`timeout` 或 `error`）。程式用迴圈依序嘗試，最多試 m 次：
- `timeout`：印 `第 i 次逾時，等待 w 秒`，w 從 1 開始每次加倍，然後再試；
- `error`：`raise RuntimeError` 並立刻停止，印 `發生錯誤，停止`；
- `ok`：印 `第 i 次成功` 並停止。

如果試了 m 次都還沒成功，印 `放棄`。請把一次嘗試寫成函式 `attempt(result)`：timeout 時 `raise TimeoutError`、error 時 `raise RuntimeError`。

## 輸入說明

第一行 m（1 ≤ m ≤ 10），第二行若干個結果（至少 m 個）。

## 輸出說明

若干行。
