while True:
    text = input()
    try:
        n = int(text)
    except ValueError:
        print("請輸入整數")
        continue
    if 1 <= n <= 10:
        print(f"收到 {n}")
        break
    print("超出範圍")
