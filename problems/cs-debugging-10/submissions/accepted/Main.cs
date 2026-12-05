using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        var a = new List<int>();
        foreach (string t in Console.ReadLine().Split()) {
            int x = int.Parse(t);
            if (x == -1) break;
            a.Add(x);
        }
        Console.WriteLine(a.Count);
        a.Reverse();
        Console.WriteLine(string.Join(" ", a));
    }
}
