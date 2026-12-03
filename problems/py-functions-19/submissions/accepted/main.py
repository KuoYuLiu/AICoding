def permute(prefix, remaining):
    if not remaining:
        print(*prefix)
        return
    for i in range(len(remaining)):
        permute(prefix + [remaining[i]], remaining[:i] + remaining[i + 1:])

n = int(input())
permute([], list(range(1, n + 1)))
