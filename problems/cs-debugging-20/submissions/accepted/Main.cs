using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        long[] a = Console.ReadLine().Split().Select(long.Parse).ToArray();
        if (a.Length == 1) {
            Console.WriteLine(0);
            return;
        }
        long low = a[0], best = -4000000001L;
        for (int i = 1; i < a.Length; i++) {
            best = Math.Max(best, a[i] - low);
            low = Math.Min(low, a[i]);
        }
        Console.WriteLine(best);
    }
}
