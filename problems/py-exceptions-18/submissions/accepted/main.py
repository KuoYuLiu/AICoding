n = int(input())
config = {}
for i in range(1, n + 1):
    line = input().strip()
    if line == "" or line.startswith("#"):
        continue
    if "=" not in line:
        print(f"第 {i} 行格式錯誤")
        continue
    key, value = line.split("=", 1)
    try:
        config[key.strip()] = int(value)
    except ValueError:
        print(f"第 {i} 行數值錯誤")
try:
    print(config["width"] * config["height"])
except KeyError:
    print("缺少設定")
