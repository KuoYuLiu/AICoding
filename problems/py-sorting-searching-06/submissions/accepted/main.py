words = input().split()
print(*sorted(words, key=len))
