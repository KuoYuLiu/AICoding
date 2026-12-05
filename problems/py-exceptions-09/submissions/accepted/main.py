text = input()
try:
    print(int(text))
except ValueError as e:
    print("錯誤類型：ValueError")
    print(f"訊息：{e}")
