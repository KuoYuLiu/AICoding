using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        var a = new HashSet<int>(Console.ReadLine().Split().Select(int.Parse));
        var b = new HashSet<int>(Console.ReadLine().Split().Select(int.Parse));
        a.IntersectWith(b);
        var both = a.ToList();
        both.Sort();
        Console.WriteLine(both.Count == 0 ? "none" : string.Join(" ", both));
    }
}
