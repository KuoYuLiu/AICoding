a, b, c = map(int, input().split())
A = [list(map(int, input().split())) for _ in range(a)]
B = [list(map(int, input().split())) for _ in range(b)]
for i in range(a):
    row = []
    for j in range(c):
        s = 0
        for k in range(b):
            s += A[i][k] * B[k][j]
        row.append(s)
    print(*row)
