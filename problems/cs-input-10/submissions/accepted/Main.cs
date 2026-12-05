using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int t = int.Parse(Console.ReadLine());
        for (int i = 1; i <= t; i++)
        {
            long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
            Console.WriteLine($"Case #{i}: {p[0] + p[1]}");
        }
    }
}
