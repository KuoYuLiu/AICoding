n = int(input())
is_prime = n >= 2
i = 2
for i in range(2, int(n ** 0.5) + 1):
    if n % i == 0:
        is_prime = False
        break
print("質數" if is_prime else "不是質數")
