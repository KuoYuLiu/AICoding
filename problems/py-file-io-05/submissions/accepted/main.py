with open("exist.txt", "w", encoding="utf-8") as f:
    f.write("hello")
name = input()
try:
    with open(name, encoding="utf-8") as f:
        print(f.read())
except FileNotFoundError:
    print("找不到檔案")
