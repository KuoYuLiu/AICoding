text = input()
with open("note.txt", "w", encoding="utf-8") as f:
    f.write(text)
with open("note.txt", "r", encoding="utf-8") as f:
    print(f.read())
