n, m = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(n)]
found = False
for i in range(n):
    for j in range(m):
        v = a[i][j]
        row_max = True
        for k in range(m):
            if a[i][k] > v:
                row_max = False
        col_min = True
        for k in range(n):
            if a[k][j] < v:
                col_min = False
        if row_max and col_min:
            print(i + 1, j + 1)
            found = True
if not found:
    print("無")
