using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long t = long.Parse(Console.ReadLine().Split()[1]);
        long[] a = Console.ReadLine().Split().Select(long.Parse).ToArray();
        Array.Sort(a);
        int lo = 0, hi = a.Length - 1;
        while (lo < hi) {
            long s = a[lo] + a[hi];
            if (s == t) {
                Console.WriteLine(a[lo] + " " + a[hi]);
                return;
            }
            if (s < t) lo++;
            else hi--;
        }
        Console.WriteLine("none");
    }
}
