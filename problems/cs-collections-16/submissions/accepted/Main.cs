using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static string Show(SortedSet<int> s) {
        return s.Count == 0 ? "empty" : string.Join(" ", s);
    }

    static void Main()
    {
        Console.ReadLine();
        var a = new SortedSet<int>(Console.ReadLine().Split().Select(int.Parse));
        var b = new SortedSet<int>(Console.ReadLine().Split().Select(int.Parse));
        var u = new SortedSet<int>(a);
        u.UnionWith(b);
        var ab = new SortedSet<int>(a);
        ab.ExceptWith(b);
        var ba = new SortedSet<int>(b);
        ba.ExceptWith(a);
        Console.WriteLine(Show(u));
        Console.WriteLine(Show(ab));
        Console.WriteLine(Show(ba));
    }
}
