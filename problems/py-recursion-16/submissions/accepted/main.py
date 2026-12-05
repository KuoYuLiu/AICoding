def permute(rest, prefix):
    if not rest:
        print(prefix)
        return
    for i in range(len(rest)):
        permute(rest[:i] + rest[i + 1:], prefix + rest[i])

permute("".join(sorted(input())), "")
