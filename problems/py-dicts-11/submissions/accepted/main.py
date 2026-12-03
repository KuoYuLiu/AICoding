votes = {}
for _ in range(int(input())):
    name = input()
    votes[name] = votes.get(name, 0) + 1
best = min(votes, key=lambda k: (-votes[k], k))
print(best, votes[best])
