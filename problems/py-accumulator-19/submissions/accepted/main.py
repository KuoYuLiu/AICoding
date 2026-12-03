s = input()
best_ch, best_len = s[0], 1
run = 1
for i in range(1, len(s)):
    if s[i] == s[i - 1]:
        run += 1
    else:
        run = 1
    if run > best_len:
        best_ch, best_len = s[i], run
print(best_ch, best_len)
