h1, m1 = map(int, input().split(":"))
h2, m2 = map(int, input().split(":"))
print(h1 < h2 or (h1 == h2 and m1 < m2))
