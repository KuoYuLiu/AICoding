using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long a = p[0], b = p[1], x = a, y = b;
        while (y != 0)
        {
            long t = x % y;
            x = y;
            y = t;
        }
        Console.WriteLine(x + " " + a / x * b);
    }
}
