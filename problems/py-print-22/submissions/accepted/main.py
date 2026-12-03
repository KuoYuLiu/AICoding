n = int(input())
total = 0
for i in range(1, n + 1):
    money = int(input())
    total += money
    print(f"{'#' + str(i):<4}{money:>15,}")
print(f"{'Sum':<4}{total:>15,}")
