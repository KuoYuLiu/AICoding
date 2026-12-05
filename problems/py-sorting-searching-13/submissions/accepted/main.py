n = int(input())
items = []
for _ in range(n):
    name, price, star = input().split()
    items.append((-int(star), int(price), name))
for star, price, name in sorted(items):
    print(name)
