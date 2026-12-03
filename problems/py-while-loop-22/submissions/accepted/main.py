n, k = map(int, input().split())
people = list(range(1, n + 1))
out = []
i = 0
while len(people) > 1:
    i = (i + k - 1) % len(people)
    out.append(people.pop(i))
print(*out if out else ["無"])
print(people[0])
