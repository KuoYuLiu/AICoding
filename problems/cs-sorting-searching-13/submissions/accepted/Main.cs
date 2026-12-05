using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int firstAtLeast(int[] a, long x) {
        int lo = 0, hi = a.Length;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (a[mid] >= x) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        Console.ReadLine();
        foreach (string t in Console.ReadLine().Split()) {
            long x = long.Parse(t);
            int l = firstAtLeast(a, x), r = firstAtLeast(a, x + 1);
            Console.WriteLine((l + 1) + " " + (r - l));
        }
    }
}
