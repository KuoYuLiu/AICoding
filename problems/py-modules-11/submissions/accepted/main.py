from collections import Counter

words = input().split()
for word, count in Counter(words).most_common(3):
    print(word, count)
