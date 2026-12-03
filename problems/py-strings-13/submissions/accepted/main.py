s = input().lower()
for ch in "abcdefghijklmnopqrstuvwxyz":
    c = s.count(ch)
    if c > 0:
        print(f"{ch}:{c}")
