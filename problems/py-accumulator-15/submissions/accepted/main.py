n = int(input())
total = 0.0
sign = 1
for i in range(n):
    total += sign / (2 * i + 1)
    sign = -sign
print(f"{4 * total:.8f}")
