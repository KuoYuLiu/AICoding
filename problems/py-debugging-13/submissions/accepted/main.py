n = int(input())
found = False
for _ in range(n):
    x = int(input())
    if x % 2 == 0:
        print(x)
        found = True
if not found:
    print("無")
