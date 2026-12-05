using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static long maxOf(long[] a, int n) {
        if (n == 1) return a[0];
        return Math.Max(a[n - 1], maxOf(a, n - 1));
    }

    static long sumOf(long[] a, int n) {
        if (n == 0) return 0;
        return a[n - 1] + sumOf(a, n - 1);
    }

    static void Main()
    {
        Console.ReadLine();
        long[] a = Console.ReadLine().Split().Select(long.Parse).ToArray();
        Console.WriteLine(maxOf(a, a.Length) + " " + sumOf(a, a.Length));
    }
}
