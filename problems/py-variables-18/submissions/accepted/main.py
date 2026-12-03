money = int(input())
r = int(input())
y = int(input())
for i in range(1, y + 1):
    money = money * (1 + r / 100)
    print(f"第 {i} 年：{round(money)}")
