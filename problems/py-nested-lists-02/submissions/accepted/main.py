r, c = map(int, input().split())
grid = [list(map(int, input().split())) for _ in range(r)]
for row in grid:
    print(sum(row))
