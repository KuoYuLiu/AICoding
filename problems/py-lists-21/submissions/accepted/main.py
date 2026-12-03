n = int(input())
intervals = sorted(tuple(map(int, input().split())) for _ in range(n))
merged = [list(intervals[0])]
for l, r in intervals[1:]:
    if l <= merged[-1][1]:
        merged[-1][1] = max(merged[-1][1], r)
    else:
        merged.append([l, r])
for l, r in merged:
    print(l, r)
