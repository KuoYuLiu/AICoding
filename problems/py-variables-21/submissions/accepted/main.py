h, m, t = map(int, input().split())
total = h * 60 + m + t
total = total % (24 * 60)
h = total // 60
m = total % 60
print(f"{h:02d}:{m:02d}")
