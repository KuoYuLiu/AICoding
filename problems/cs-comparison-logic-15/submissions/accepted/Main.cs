using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
        Console.WriteLine((p[0] % 2 == 0) != (p[1] % 2 == 0) ? "yes" : "no");
        Console.WriteLine(p[0] ^ p[1]);
    }
}
