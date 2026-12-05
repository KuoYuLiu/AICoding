n = int(input())
rows = []
for _ in range(n):
    name, score = input().split()
    rows.append((name, int(score)))
rows.sort(key=lambda row: (-row[1], row[0]))
rank = 0
for i, (name, score) in enumerate(rows):
    if i == 0 or score != rows[i - 1][1]:
        rank = i + 1
    print(rank, name, score)
