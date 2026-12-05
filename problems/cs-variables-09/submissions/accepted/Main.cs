using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long a = p[0], b = p[1], c = p[2], k = p[3];
        for (long i = 0; i < k % 3; i++)
        {
            long t = a;
            a = b;
            b = c;
            c = t;
        }
        Console.WriteLine(a + " " + b + " " + c);
    }
}
