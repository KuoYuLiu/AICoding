using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        var book = new Dictionary<string, string>();
        for (int i = 0; i < n; i++) {
            string[] p = Console.ReadLine().Split();
            book[p[0]] = p[1];
        }
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++) {
            string name = Console.ReadLine().Trim();
            Console.WriteLine(book.ContainsKey(name) ? book[name] : "not found");
        }
    }
}
