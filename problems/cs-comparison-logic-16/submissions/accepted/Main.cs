using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] c = Console.ReadLine().Split().Select(long.Parse).ToArray();
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++)
        {
            long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
            long d = (p[0] - c[0]) * (p[0] - c[0]) + (p[1] - c[1]) * (p[1] - c[1]);
            Console.WriteLine(d < c[2] * c[2] ? "inside" : d == c[2] * c[2] ? "on" : "outside");
        }
    }
}
