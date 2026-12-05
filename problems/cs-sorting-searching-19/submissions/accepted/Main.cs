using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        long[][] v = new long[n][];
        for (int i = 0; i < n; i++) v[i] = Console.ReadLine().Split().Select(long.Parse).ToArray();
        Array.Sort(v, (a, b) => a[0] != b[0] ? a[0].CompareTo(b[0]) : a[1].CompareTo(b[1]));
        long total = 0, l = v[0][0], r = v[0][1];
        for (int i = 1; i <= n; i++) {
            if (i < n && v[i][0] <= r) {
                r = Math.Max(r, v[i][1]);
                continue;
            }
            Console.WriteLine(l + " " + r);
            total += r - l;
            if (i < n) {
                l = v[i][0];
                r = v[i][1];
            }
        }
        Console.WriteLine(total);
    }
}
