s = input()
clean = ""
for ch in s.lower():
    if ch.isalnum():
        clean += ch
print("Yes" if clean == clean[::-1] else "No")
