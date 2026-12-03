n = int(input())
total = 0.0
count = 0
absent = 0
for _ in range(n):
    name, score = input().split(",")
    score = score.strip()
    if score == "缺考":
        absent += 1
    else:
        total += float(score)
        count += 1
if count == 0:
    print("平均 無")
else:
    print(f"平均 {total / count:.1f}")
print(f"缺考 {absent} 人")
