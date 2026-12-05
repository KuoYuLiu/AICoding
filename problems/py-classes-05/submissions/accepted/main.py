class Wallet:
    def __init__(self):
        self.money = 0

    def add(self, x):
        self.money += x

a = Wallet()
b = Wallet()
n = int(input())
for _ in range(n):
    who, x = input().split()
    if who == "A":
        a.add(int(x))
    else:
        b.add(int(x))
print(a.money, b.money)
