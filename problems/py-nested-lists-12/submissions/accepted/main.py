r, c = map(int, input().split())
g = [list(input()) for _ in range(r)]
cmd = input()
if cmd == "H":
    g = [row[::-1] for row in g]
else:
    g = g[::-1]
for row in g:
    print("".join(row))
