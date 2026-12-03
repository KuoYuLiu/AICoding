n = int(input())
a = 1
items = [a]
for k in range(2, n + 1):
    a = a * 2 + k
    items.append(a)
print(*items)
