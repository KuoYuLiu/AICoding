b = [list(input()) for _ in range(3)]
lines_ = []
for i in range(3):
    lines_.append(b[i])
    lines_.append([b[0][i], b[1][i], b[2][i]])
lines_.append([b[0][0], b[1][1], b[2][2]])
lines_.append([b[0][2], b[1][1], b[2][0]])
winner = "draw"
for line in lines_:
    if line[0] != "." and line[0] == line[1] == line[2]:
        winner = line[0]
print(winner)
