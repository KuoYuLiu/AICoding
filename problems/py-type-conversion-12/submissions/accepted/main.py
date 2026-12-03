s = input()
digits = ""
for ch in s:
    if ch.isdigit():
        digits += ch
print(int(digits) * 2)
