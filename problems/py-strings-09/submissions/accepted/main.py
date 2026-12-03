words = input().split()
print(len(words))
longest = words[0]
for w in words:
    if len(w) > len(longest):
        longest = w
print(longest)
