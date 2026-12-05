using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        var parts = new List<int>();
        for (int i = 1; i <= n; i++)
        {
            if (i % 7 == 0 || i.ToString().Contains("7")) continue;
            parts.Add(i);
        }
        Console.WriteLine(string.Join(" ", parts));
    }
}
