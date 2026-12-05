using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long n = long.Parse(Console.ReadLine()), lo = 0, hi = 2000000000L;
        while (lo < hi)
        {
            long mid = (lo + hi + 1) / 2;
            if (mid * mid <= n) lo = mid;
            else hi = mid - 1;
        }
        Console.WriteLine(lo);
    }
}
