n = int(input())
sx = 0
sy = 0
for _ in range(n):
    x, y = map(int, input().split())
    sx += x
    sy += y
print(sx, sy)
