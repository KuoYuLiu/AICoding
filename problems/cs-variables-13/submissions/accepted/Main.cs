using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long a = p[0], b = p[1];
        a = a + b;
        Console.WriteLine(a + " " + b);
        b = a - b;
        Console.WriteLine(a + " " + b);
        a = a - b;
        Console.WriteLine(a + " " + b);
    }
}
