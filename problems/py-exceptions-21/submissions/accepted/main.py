def parse_row(line, seen):
    fields = line.split(",")
    if len(fields) != 3:
        raise ValueError("欄位數錯誤")
    sid, name, score = fields
    if sid in seen:
        raise ValueError("學號重複")
    try:
        score = int(score)
    except ValueError:
        raise ValueError("分數錯誤")
    if not 0 <= score <= 100:
        raise ValueError("分數錯誤")
    return sid, score

n = int(input())
input()
seen = set()
scores = []
for i in range(1, n + 1):
    try:
        sid, score = parse_row(input().strip(), seen)
    except ValueError as e:
        print(f"第 {i} 行{e}")
        continue
    seen.add(sid)
    scores.append(score)
if scores:
    print(f"匯入 {len(scores)} 筆，平均 {sum(scores) / len(scores):.2f}")
else:
    print("匯入 0 筆")
