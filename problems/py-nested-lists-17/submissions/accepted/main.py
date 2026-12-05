r, c = map(int, input().split())
g = [list(map(int, input().split())) for _ in range(r)]
seen = [[False] * c for _ in range(r)]
moves = [(0, 1), (1, 0), (0, -1), (-1, 0)]
i = j = d = 0
out = []
for _ in range(r * c):
    out.append(g[i][j])
    seen[i][j] = True
    ni, nj = i + moves[d][0], j + moves[d][1]
    if not (0 <= ni < r and 0 <= nj < c and not seen[ni][nj]):
        d = (d + 1) % 4
        ni, nj = i + moves[d][0], j + moves[d][1]
    i, j = ni, nj
print(*out)
