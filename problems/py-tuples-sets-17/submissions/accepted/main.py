s = input()
best = 0
left = 0
window = set()
for ch in s:
    while ch in window:
        window.remove(s[left])
        left += 1
    window.add(ch)
    best = max(best, len(window))
print(best)
