class Version:
    def __init__(self, text):
        self.text = text
        self.parts = [int(x) for x in text.split(".")]

    def __eq__(self, other):
        return self.parts == other.parts

    def __lt__(self, other):
        return self.parts < other.parts

n = int(input())
versions = [Version(input()) for _ in range(n)]
for v in sorted(versions):
    print(v.text)
