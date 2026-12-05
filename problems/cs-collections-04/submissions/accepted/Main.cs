using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        var s = new HashSet<int>(Console.ReadLine().Split().Select(int.Parse));
        Console.ReadLine();
        foreach (string t in Console.ReadLine().Split()) Console.WriteLine(s.Contains(int.Parse(t)) ? "yes" : "no");
    }
}
