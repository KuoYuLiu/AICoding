pairs = {}
for _ in range(int(input())):
    items = sorted(input().split())
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            key = (items[i], items[j])
            pairs[key] = pairs.get(key, 0) + 1
best = min(pairs, key=lambda k: (-pairs[k], k))
print(best[0], best[1], pairs[best])
