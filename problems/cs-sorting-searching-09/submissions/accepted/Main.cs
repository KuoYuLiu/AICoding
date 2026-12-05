using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        int[][] pts = new int[n][];
        for (int i = 0; i < n; i++) pts[i] = Console.ReadLine().Split().Select(int.Parse).ToArray();
        Array.Sort(pts, (p, q) => p[0] != q[0] ? p[0].CompareTo(q[0]) : q[1].CompareTo(p[1]));
        foreach (int[] p in pts) Console.WriteLine(p[0] + " " + p[1]);
    }
}
