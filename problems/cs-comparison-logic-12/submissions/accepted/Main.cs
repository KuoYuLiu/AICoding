using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long a = p[0], b = p[1], c = p[2];
        Console.WriteLine(a + b > c && a + c > b && b + c > a ? "yes" : "no");
    }
}
