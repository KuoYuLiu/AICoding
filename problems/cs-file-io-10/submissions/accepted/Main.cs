using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        File.WriteAllLines("a.txt", Console.ReadLine().Split());
        Console.ReadLine();
        File.WriteAllLines("b.txt", Console.ReadLine().Split());
        using (var a = new StreamReader("a.txt"))
        using (var b = new StreamReader("b.txt"))
        using (var c = new StreamWriter("c.txt")) {
            string x = a.ReadLine(), y = b.ReadLine();
            while (x != null || y != null) {
                if (y == null || (x != null && int.Parse(x) <= int.Parse(y))) {
                    c.WriteLine(x);
                    x = a.ReadLine();
                } else {
                    c.WriteLine(y);
                    y = b.ReadLine();
                }
            }
        }
        Console.WriteLine(string.Join(" ", File.ReadAllLines("c.txt")));
    }
}
