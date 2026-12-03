a, b, c = map(float, input().split())
if abs(a + b - c) < 1e-9:
    print("相等")
else:
    print("不相等")
