n = int(input())
total = 0.0
skipped = 0
for _ in range(n):
    s = input()
    try:
        total += float(s)
    except ValueError:
        skipped += 1
print(f"{total:.2f}")
print(skipped)
