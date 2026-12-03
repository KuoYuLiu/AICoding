a = input().split()
k = int(input()) % len(a)
print(" ".join(a[-k:] + a[:-k] if k else a))
