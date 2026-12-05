a = set(map(int, input().split()))
b = set(map(int, input().split()))
for s in (a & b, a | b, a - b):
    print(" ".join(map(str, sorted(s))) if s else "empty")
