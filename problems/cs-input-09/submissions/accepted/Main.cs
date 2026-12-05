using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] a = Console.ReadLine().Trim().Split(',').Select(long.Parse).ToArray();
        Console.WriteLine($"{a.Length} {a.Sum()} {a.Max()}");
    }
}
