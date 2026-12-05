using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        int[][] m = new int[n][];
        for (int i = 0; i < n; i++) {
            int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
            m[i] = new[] { p[0], p[1], i + 1 };
        }
        Array.Sort(m, (a, b) => a[1] != b[1] ? a[1].CompareTo(b[1]) : a[2].CompareTo(b[2]));
        var chosen = new List<int>();
        int end = -1;
        foreach (int[] x in m)
            if (x[0] >= end) {
                chosen.Add(x[2]);
                end = x[1];
            }
        Console.WriteLine(chosen.Count);
        Console.WriteLine(string.Join(" ", chosen));
    }
}
