words = input().split()
result = ""
for w in words:
    result += w[0].upper() + "."
print(result)
