d, g = map(int, input().split())
money = 0
days = 0
while money < g:
    money += d
    days += 1
print(days)
