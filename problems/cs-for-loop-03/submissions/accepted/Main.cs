using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        var parts = new List<int>();
        for (int i = 2; i <= n; i += 2) parts.Add(i);
        Console.WriteLine(string.Join(" ", parts));
    }
}
