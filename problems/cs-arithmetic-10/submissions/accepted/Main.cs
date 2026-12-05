using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long a = p[0], b = p[1];
        if (b < 0)
        {
            a = -a;
            b = -b;
        }
        long x = Math.Abs(a), y = b;
        while (y != 0)
        {
            long t = x % y;
            x = y;
            y = t;
        }
        a /= x;
        b /= x;
        Console.WriteLine(b == 1 ? a.ToString() : a + "/" + b);
    }
}
