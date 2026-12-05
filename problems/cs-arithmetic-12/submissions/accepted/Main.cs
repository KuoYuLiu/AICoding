using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long a = p[0], d = p[1], n = p[2];
        long last = a + (n - 1) * d;
        Console.WriteLine(last + " " + (a + last) * n / 2);
    }
}
