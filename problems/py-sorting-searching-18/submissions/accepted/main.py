n = int(input())
meetings = [tuple(map(int, input().split())) for _ in range(n)]
meetings.sort(key=lambda m: (m[1], m[0]))
end = -1
count = 0
for s, e in meetings:
    if s >= end:
        count += 1
        end = e
print(count)
