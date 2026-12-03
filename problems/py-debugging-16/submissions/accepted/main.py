import sys
text = sys.stdin.read().lower()
clean = ""
for ch in text:
    clean += ch if "a" <= ch <= "z" else " "
count = {}
for w in clean.split():
    count[w] = count.get(w, 0) + 1
for w in sorted(count):
    print(w, count[w])
