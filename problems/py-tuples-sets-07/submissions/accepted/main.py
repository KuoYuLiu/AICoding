seen = set()
answer = "none"
for x in input().split():
    if x in seen:
        answer = x
        break
    seen.add(x)
print(answer)
