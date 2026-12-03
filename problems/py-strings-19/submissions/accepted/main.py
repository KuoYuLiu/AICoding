s = input().strip()
sign = ""
if s[0] == "-":
    sign = "-"
    s = s[1:]
parts = []
while len(s) > 3:
    parts.append(s[-3:])
    s = s[:-3]
parts.append(s)
print(sign + ",".join(reversed(parts)))
