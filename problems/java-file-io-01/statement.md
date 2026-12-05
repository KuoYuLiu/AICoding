## 題目敘述

讀入一行文字，寫進檔案 `note.txt` 並關閉，再重新開啟、讀出來印到螢幕上。

## 輸入說明

一行文字（長度 ≤ 200，只含英文、數字、空白與標點）。

## 輸出說明

一行（與輸入相同）。

## 提示

寫檔用 `PrintWriter`（包住 `FileWriter`），讀檔用 `BufferedReader`（包住 `FileReader`），用完要 `close()`。
