r, c = map(int, input().split())
seats = [input().split() for _ in range(r)]
target = input()
answer = "not found"
for i in range(r):
    for j in range(c):
        if seats[i][j] == target:
            answer = f"{i + 1} {j + 1}"
print(answer)
