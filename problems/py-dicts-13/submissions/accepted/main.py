scores = {}
for _ in range(int(input())):
    name, s = input().split()
    scores.setdefault(name, []).append(int(s))
for name in sorted(scores):
    s = scores[name]
    print(name, len(s), f"{sum(s) / len(s):.1f}")
