a = int(input())
count = 0
while True:
    g = int(input())
    count += 1
    if g > a:
        print("太大")
    elif g < a:
        print("太小")
    else:
        print(f"答對了，共猜 {count} 次")
        break
