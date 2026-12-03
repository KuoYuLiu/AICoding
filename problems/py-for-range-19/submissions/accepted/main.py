n, k = map(int, input().split())
cells = list(map(int, input().split()))
total = 0
for i in range(0, n, k):
    total += cells[i]
print(total)
