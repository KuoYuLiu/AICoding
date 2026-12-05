using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int prev = a[0], best = int.MinValue;
        string line = "";
        for (int i = 1; i < n; i++)
        {
            line += (i > 1 ? " " : "") + (a[i] - prev);
            best = Math.Max(best, a[i] - prev);
            prev = a[i];
        }
        Console.WriteLine(line);
        Console.WriteLine(best);
    }
}
