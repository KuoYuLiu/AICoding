words = input().split()
used = set()
answer = "ok"
for i, w in enumerate(words):
    if w in used:
        answer = f"{i + 1} repeat"
        break
    if i > 0 and words[i - 1][-1] != w[0]:
        answer = f"{i + 1} chain"
        break
    used.add(w)
print(answer)
