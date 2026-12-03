import sys
k = int(sys.stdin.readline())
text = sys.stdin.read().lower()
clean = "".join(ch if "a" <= ch <= "z" else " " for ch in text)
count = {}
for w in clean.split():
    count[w] = count.get(w, 0) + 1
for w, c in sorted(count.items(), key=lambda item: (-item[1], item[0]))[:k]:
    print(w, c)
