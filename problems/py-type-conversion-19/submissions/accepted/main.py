m1, s1 = map(int, input().split(":"))
m2, s2 = map(int, input().split(":"))
total = (m1 + m2) * 60 + s1 + s2
print(f"{total // 60}:{total % 60:02d}")
