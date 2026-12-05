using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static long pieces(long[] a, long len) {
        long c = 0;
        foreach (long x in a) c += x / len;
        return c;
    }

    static void Main()
    {
        long k = long.Parse(Console.ReadLine().Split()[1]);
        long[] a = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long lo = 0, hi = 1000000000;
        while (lo < hi) {
            long mid = (lo + hi + 1) / 2;
            if (pieces(a, mid) >= k) lo = mid;
            else hi = mid - 1;
        }
        Console.WriteLine(lo);
    }
}
