s = input()
result = ""
for i in range(len(s)):
    if s[i] in result:
        continue
    for j in range(i + 1, len(s)):
        if s[j] == s[i]:
            result += s[i]
            break
print(result if result else "無")
