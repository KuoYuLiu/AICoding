c, q = map(int, input().split())
cache = {}
for key in input().split():
    if key in cache:
        del cache[key]
        cache[key] = True
        print("hit")
    else:
        if len(cache) == c:
            oldest = next(iter(cache))
            del cache[oldest]
            print("evict", oldest)
        cache[key] = True
        print("miss")
