using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int k = int.Parse(Console.ReadLine().Split()[1]);
        long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
        int n = p.Length;
        double[] ma = new double[n];
        long s = 0;
        var parts = new List<string>();
        for (int i = 0; i < n; i++)
        {
            s += p[i];
            if (i >= k) s -= p[i - k];
            ma[i] = i >= k - 1 ? (double)s / k : -1;
            parts.Add(ma[i] < 0 ? "-" : ma[i].ToString("F2"));
        }
        int cross = 0;
        for (int i = 1; i < n; i++)
            if (ma[i - 1] >= 0 && p[i - 1] < ma[i - 1] && p[i] > ma[i]) cross++;
        Console.WriteLine(string.Join(" ", parts));
        Console.WriteLine(cross);
    }
}
