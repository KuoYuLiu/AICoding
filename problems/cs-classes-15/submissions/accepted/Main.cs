using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Book {
        public bool Out = false;
        public int Times = 0;
    }

    class Library {
        private SortedDictionary<string, Book> books = new SortedDictionary<string, Book>(StringComparer.Ordinal);

        public string Add(string t) {
            if (books.ContainsKey(t)) return "exists";
            books[t] = new Book();
            return "";
        }

        public string Borrow(string t) {
            if (!books.ContainsKey(t)) return "no such book";
            Book b = books[t];
            if (b.Out) return "unavailable";
            b.Out = true;
            b.Times++;
            return "ok";
        }

        public string GiveBack(string t) {
            if (!books.ContainsKey(t)) return "no such book";
            Book b = books[t];
            if (!b.Out) return "not borrowed";
            b.Out = false;
            return "ok";
        }

        public void Report() {
            foreach (var kv in books) Console.WriteLine(kv.Key + " " + (kv.Value.Out ? "out" : "in") + " " + kv.Value.Times);
        }
    }

    static void Main()
    {
        var lib = new Library();
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++) {
            string[] p = Console.ReadLine().Split();
            if (p[0] == "report") {
                lib.Report();
                continue;
            }
            string msg = p[0] == "add" ? lib.Add(p[1]) : p[0] == "borrow" ? lib.Borrow(p[1]) : lib.GiveBack(p[1]);
            if (msg != "") Console.WriteLine(msg);
        }
    }
}
