p = int(input())
paid = 0
while paid < p:
    paid += int(input())
    print(f"已投 {paid} 元")
change = paid - p
print(f"找零 {change} 元")
counts = []
for coin in (50, 10, 5, 1):
    counts.append(change // coin)
    change %= coin
print(f"50元 {counts[0]} 枚 10元 {counts[1]} 枚 5元 {counts[2]} 枚 1元 {counts[3]} 枚")
