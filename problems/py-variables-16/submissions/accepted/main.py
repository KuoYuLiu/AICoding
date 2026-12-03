a, b, c = input().split()
k = int(input())
for _ in range(k % 3):
    a, b, c = b, c, a
print(a, b, c)
