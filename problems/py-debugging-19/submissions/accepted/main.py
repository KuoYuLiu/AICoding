n = int(input())
ok = 0
for i in range(1, n + 1):
    parts = input().split()
    if len(parts) != 2:
        print(i, "欄位數錯誤")
        continue
    try:
        age = int(parts[1])
    except ValueError:
        print(i, "年齡不是整數")
        continue
    if age < 0 or age > 150:
        print(i, "年齡超出範圍")
        continue
    ok += 1
print(ok)
