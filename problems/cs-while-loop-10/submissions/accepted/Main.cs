using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long a = p[0], b = p[1];
        while (b != 0)
        {
            Console.WriteLine(a + " " + b);
            long t = a % b;
            a = b;
            b = t;
        }
        Console.WriteLine(a);
    }
}
