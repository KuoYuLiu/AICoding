text = input()
try:
    n = int(text)
except ValueError:
    print("失敗")
else:
    print(f"成功：{n}")
finally:
    print("結束")
