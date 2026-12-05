class Book:
    def __init__(self, title):
        self.title = title
        self.borrowed = False

class Library:
    def __init__(self):
        self.books = {}

    def add(self, title):
        self.books[title] = Book(title)

    def borrow(self, title):
        book = self.books.get(title)
        if book is None:
            return "沒有這本書"
        if book.borrowed:
            return "已借出"
        book.borrowed = True
        return None

    def give_back(self, title):
        book = self.books.get(title)
        if book is None:
            return "沒有這本書"
        if not book.borrowed:
            return "沒有借出"
        book.borrowed = False
        return None

lib = Library()
q = int(input())
for _ in range(q):
    parts = input().split()
    if parts[0] == "add":
        lib.add(parts[1])
    elif parts[0] == "borrow":
        msg = lib.borrow(parts[1])
        if msg:
            print(msg)
    elif parts[0] == "return":
        msg = lib.give_back(parts[1])
        if msg:
            print(msg)
    else:
        for title in sorted(lib.books):
            print(title, "借出" if lib.books[title].borrowed else "在館")
