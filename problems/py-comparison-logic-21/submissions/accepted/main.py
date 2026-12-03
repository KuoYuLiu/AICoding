y1, m1, d1 = map(int, input().split())
y2, m2, d2 = map(int, input().split())
print(y1 < y2 or (y1 == y2 and (m1 < m2 or (m1 == m2 and d1 < d2))))
