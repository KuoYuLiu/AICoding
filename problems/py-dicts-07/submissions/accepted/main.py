count = {}
for ch in input().lower():
    if ch.isalpha():
        count[ch] = count.get(ch, 0) + 1
for ch in sorted(count):
    print(ch, count[ch])
