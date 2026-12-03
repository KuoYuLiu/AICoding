n = int(input())
total = 0
for _ in range(n):
    s = input().strip()
    sign = -1 if s.startswith("-") else 1
    s = s.lstrip("-")
    if "." in s:
        whole, frac = s.split(".")
    else:
        whole, frac = s, ""
    frac = (frac + "00")[:2]
    total += sign * (int(whole or "0") * 100 + int(frac))
sign = "-" if total < 0 else ""
total = abs(total)
print(f"{sign}{total // 100}.{total % 100:02d}")
