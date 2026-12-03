s = input()
c = input()
positions = []
for i in range(len(s)):
    if s[i] == c:
        positions.append(i)
if positions:
    print(*positions)
else:
    print(-1)
