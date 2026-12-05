s = input()
letters = set()
for ch in s:
    if "a" <= ch <= "z":
        letters.add(ch)
print("".join(sorted(letters)) if letters else "none")
