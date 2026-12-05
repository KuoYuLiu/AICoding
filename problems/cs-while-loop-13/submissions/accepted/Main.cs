using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long a = p[0], b = p[1], r1 = p[2], r2 = p[3];
        int years = 0;
        while (a <= b && years < 1000)
        {
            a = a * (100 + r1) / 100;
            b = b * (100 + r2) / 100;
            years++;
        }
        Console.WriteLine(a <= b ? "never" : $"{years} {a} {b}");
    }
}
