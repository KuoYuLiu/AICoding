n = int(input())
if n == 0:
    print(f"{0:.6f} 0")
else:
    x = float(n)
    count = 0
    while True:
        nxt = (x + n / x) / 2
        count += 1
        if abs(nxt - x) < 1e-9:
            x = nxt
            break
        x = nxt
    print(f"{x:.6f} {count}")
