def subsets(s, i, chosen):
    if i == len(s):
        print(chosen if chosen else "{}")
        return
    subsets(s, i + 1, chosen)
    subsets(s, i + 1, chosen + s[i])

s = input()
subsets(s, 0, "")
