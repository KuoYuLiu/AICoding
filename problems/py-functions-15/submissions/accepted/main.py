def add_tax(price):
    rate = 0.05
    return round(price * (1 + rate))

rate = 0
n = int(input())
for p in map(int, input().split()):
    print(add_tax(p))
print(rate)
