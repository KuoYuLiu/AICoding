using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long k = long.Parse(Console.ReadLine().Split()[1]);
        long[] a = Console.ReadLine().Split().Select(long.Parse).ToArray();
        var first = new Dictionary<long, int>();
        for (int j = 1; j <= a.Length; j++) {
            long x = a[j - 1];
            if (first.ContainsKey(k - x)) {
                Console.WriteLine(first[k - x] + " " + j);
                return;
            }
            if (!first.ContainsKey(x)) first[x] = j;
        }
        Console.WriteLine("none");
    }
}
