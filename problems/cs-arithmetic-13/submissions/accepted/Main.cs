using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long a = p[0], b = p[1], m = p[2];
        long result = 1 % m, bas = a % m;
        while (b > 0)
        {
            if (b % 2 == 1) result = result * bas % m;
            bas = bas * bas % m;
            b /= 2;
        }
        Console.WriteLine(result);
    }
}
