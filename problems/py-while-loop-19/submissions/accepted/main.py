n = int(input())
seen = set()
while n != 1 and n not in seen:
    seen.add(n)
    total = 0
    while n > 0:
        total += (n % 10) ** 2
        n //= 10
    n = total
print("快樂" if n == 1 else "不快樂")
