using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        long[] a = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long cur = a[0], best = a[0];
        for (int i = 1; i < a.Length; i++) {
            cur = cur > 0 ? cur + a[i] : a[i];
            if (cur > best) best = cur;
        }
        Console.WriteLine(best);
    }
}
