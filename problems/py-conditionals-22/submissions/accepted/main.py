a, b = input().split()
ranks = "23456789TJQKA"
suits = "CDHS"
def key(card):
    rank = card[:-1]
    if rank == "10":
        rank = "T"
    return (ranks.index(rank), suits.index(card[-1]))
if a == b:
    print("相同")
elif key(a) > key(b):
    print(a)
else:
    print(b)
