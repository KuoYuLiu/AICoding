info = {}
for _ in range(int(input())):
    date, name, price = input().split()
    price = int(price)
    if name not in info:
        info[name] = {"low": price, "high": price, "last": price}
    else:
        rec = info[name]
        rec["low"] = min(rec["low"], price)
        rec["high"] = max(rec["high"], price)
        rec["last"] = price
for name in sorted(info):
    rec = info[name]
    print(name, rec["low"], rec["high"], rec["last"])
