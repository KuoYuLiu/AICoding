n = int(input())
p = list(map(int, input().split()))
for i in range(1, n):
    print(f"{p[i] - p[i - 1]:+d}")
