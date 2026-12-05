text = input()
with open("text.txt", "w", encoding="utf-8") as f:
    f.write(text)
with open("text.txt", "rb") as f:
    data = f.read()
with open("text.txt", encoding="utf-8") as f:
    chars = f.read()
print(len(data))
print(len(chars))
print(*[len(ch.encode("utf-8")) for ch in chars])
