s = input().strip()
last = {}
start = 0
best_start, best_len = 0, 0
for i, ch in enumerate(s):
    if ch in last and last[ch] >= start:
        start = last[ch] + 1
    last[ch] = i
    if i - start + 1 > best_len:
        best_start, best_len = start, i - start + 1
print(best_len, s[best_start:best_start + best_len])
