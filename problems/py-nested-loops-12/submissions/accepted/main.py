r, c = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(r)]
b = [list(map(int, input().split())) for _ in range(r)]
for i in range(r):
    row = []
    for j in range(c):
        row.append(a[i][j] + b[i][j])
    print(*row)
