def save(config):
    with open("settings.txt", "w", encoding="utf-8") as f:
        for key in sorted(config):
            f.write(f"{key}={config[key]}\n")

def load():
    config = {}
    with open("settings.txt", encoding="utf-8") as f:
        for line in f:
            key, value = line.rstrip("\n").split("=", 1)
            config[key] = value
    return config

n = int(input())
save(dict(input().split(" ", 1) for _ in range(n)))
m = int(input())
config = load()
for _ in range(m):
    key, value = input().split(" ", 1)
    config[key] = value
save(config)
with open("settings.txt", encoding="utf-8") as f:
    print(f.read().rstrip("\n"))
