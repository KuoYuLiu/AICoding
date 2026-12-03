count = {}
for w in input().split():
    count[w] = count.get(w, 0) + 1
for w, c in count.items():
    print(w, c)
