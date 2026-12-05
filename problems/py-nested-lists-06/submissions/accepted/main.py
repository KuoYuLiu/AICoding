n = int(input())
a = [list(map(int, input().split())) for _ in range(n)]
total = 0
for i in range(n):
    total += a[i][i]
print(total)
