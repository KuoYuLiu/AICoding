from collections import Counter
import re

words = re.findall(r"[a-z]+", input())
counts = Counter()
for w in words:
    for i in range(len(w) - 1):
        counts[w[i:i + 2]] += 1
ranked = sorted(counts.items(), key=lambda item: (-item[1], item[0]))[:3]
if not ranked:
    print("none")
for pair, n in ranked:
    print(pair, n)
