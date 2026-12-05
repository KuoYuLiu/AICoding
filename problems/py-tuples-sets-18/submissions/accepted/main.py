moves = {"U": (0, 1), "D": (0, -1), "L": (-1, 0), "R": (1, 0)}
x = y = 0
visited = {(0, 0)}
for ch in input():
    dx, dy = moves[ch]
    x, y = x + dx, y + dy
    visited.add((x, y))
print(len(visited))
