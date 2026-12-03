def is_even(n):
    return n % 2 == 0

count = 0
for x in map(int, input().split()):
    if is_even(x):
        count += 1
print(count)
