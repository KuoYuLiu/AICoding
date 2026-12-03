n = int(input())
for _ in range(n):
    name = input()
    scores = map(int, input().split())
    print(name, sum(scores))
