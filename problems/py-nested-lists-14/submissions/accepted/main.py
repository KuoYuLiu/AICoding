r, c = map(int, input().split())
g = [list(map(int, input().split())) for _ in range(r)]
k = int(input())
count = 0
for row in g:
    if k in row:
        count += 1
print(count)
