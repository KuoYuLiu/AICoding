using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        var s = new HashSet<int>();
        foreach (string t in Console.ReadLine().Split()) s.Add(int.Parse(t));
        var sorted = s.ToList();
        sorted.Sort();
        Console.WriteLine(s.Count);
        Console.WriteLine(string.Join(" ", sorted));
    }
}
