n = int(input())
a = b = c = d = f = 0
for s in map(int, input().split()):
    if s >= 90:
        a += 1
    elif s >= 80:
        b += 1
    elif s >= 70:
        c += 1
    elif s >= 60:
        d += 1
    else:
        f += 1
print(f"A: {a}")
print(f"B: {b}")
print(f"C: {c}")
print(f"D: {d}")
print(f"F: {f}")
