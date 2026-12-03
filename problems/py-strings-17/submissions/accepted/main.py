small = {"a", "an", "the", "of", "and", "in"}
words = input().lower().split()
result = []
for i, w in enumerate(words):
    if i > 0 and w in small:
        result.append(w)
    else:
        result.append(w[0].upper() + w[1:])
print(" ".join(result))
