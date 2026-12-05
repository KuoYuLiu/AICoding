from collections import deque

q = int(input())
line = deque()
for _ in range(q):
    parts = input().split()
    if parts[0] == "join":
        line.append(parts[1])
    elif parts[0] == "vip":
        line.appendleft(parts[1])
    elif parts[0] == "serve":
        print(line.popleft() if line else "empty")
    else:
        line.rotate(int(parts[1]))
print(" ".join(line) if line else "empty")
