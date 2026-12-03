n = int(input())
latest = {}
for _ in range(n):
    minute, value = input().split()
    latest[int(minute)] = value
valid = []
for minute in sorted(latest):
    value = latest[minute]
    if value == "NA":
        continue
    t = float(value)
    if t < -50 or t > 60:
        continue
    valid.append((minute, value, t))
for minute, value, t in valid:
    print(minute, value)
if valid:
    print(f"{sum(t for _, _, t in valid) / len(valid):.2f}")
else:
    print("無有效資料")
