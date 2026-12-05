def load_point(text):
    try:
        x, y = text.split(",")
        return int(x), int(y)
    except ValueError:
        raise ValueError(f"座標格式錯誤：{text}")

n = int(input())
for _ in range(n):
    text = input()
    try:
        x, y = load_point(text)
        print(x + y)
    except ValueError as e:
        print(e)
