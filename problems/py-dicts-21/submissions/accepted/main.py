n, m = map(int, input().split())
graph = {}
for _ in range(m):
    a, b = input().split()
    graph.setdefault(a, []).append(b)
    graph.setdefault(b, []).append(a)
s, t = input().split()
dist = {s: 0}
queue = [s]
i = 0
while i < len(queue):
    cur = queue[i]
    i += 1
    for nxt in graph.get(cur, []):
        if nxt not in dist:
            dist[nxt] = dist[cur] + 1
            queue.append(nxt)
print(dist.get(t, -1))
