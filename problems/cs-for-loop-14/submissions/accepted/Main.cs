using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        long a = 1, b = 1;
        var parts = new List<long>();
        for (int i = 1; i <= n; i++)
        {
            parts.Add(a);
            long t = a + b;
            a = b;
            b = t;
        }
        Console.WriteLine(string.Join(" ", parts));
    }
}
