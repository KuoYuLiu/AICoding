n = int(input())
scores = []
bad = []
for i in range(1, n + 1):
    try:
        name, score = input().split()
        score = int(score)
        if not 0 <= score <= 100:
            raise ValueError("out of range")
        scores.append(score)
    except ValueError:
        bad.append(str(i))
print(f"{sum(scores) / len(scores):.2f}" if scores else "無有效資料")
print("無效：" + (" ".join(bad) if bad else "無"))
