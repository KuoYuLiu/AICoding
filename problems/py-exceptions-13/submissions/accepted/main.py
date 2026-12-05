def safe_get(items, k, default):
    try:
        return items[k]
    except IndexError:
        return default

words = input().split()
k, default = input().split()
print(safe_get(words, int(k), default))
