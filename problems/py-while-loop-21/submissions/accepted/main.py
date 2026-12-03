n = int(input())
moves = list(map(int, input().split()))
current = 0
i = 0
while True:
    current += moves[i]
    if current >= n:
        player = "A" if i % 2 == 0 else "B"
        print(player, current)
        break
    i += 1
