class Node:
    def __init__(self, name):
        self.name = name

    def size(self):
        raise NotImplementedError

    def show(self, depth):
        raise NotImplementedError

class File(Node):
    def __init__(self, name, size):
        super().__init__(name)
        self._size = size

    def size(self):
        return self._size

    def show(self, depth):
        return "  " * depth + f"{self.name} ({self._size})"

class Folder(Node):
    def __init__(self, name):
        super().__init__(name)
        self.children = []

    def add(self, node):
        self.children.append(node)

    def size(self):
        return sum(child.size() for child in self.children)

    def show(self, depth):
        lines_ = ["  " * depth + f"{self.name}/ ({self.size()})"]
        for child in self.children:
            lines_.append(child.show(depth + 1))
        return "\n".join(lines_)

folders = {"root": Folder("root")}
q = int(input())
for _ in range(q):
    parts = input().split()
    if parts[0] == "mkdir":
        folder = Folder(parts[2])
        folders[parts[2]] = folder
        folders[parts[1]].add(folder)
    else:
        folders[parts[1]].add(File(parts[2], int(parts[3])))
print(folders["root"].show(0))
