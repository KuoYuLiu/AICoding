using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int sum = p[0] + p[1] + p[2];
        double avg = sum / 3.0;
        int maxv = Math.Max(p[0], Math.Max(p[1], p[2])), minv = Math.Min(p[0], Math.Min(p[1], p[2]));
        Console.WriteLine(sum + " " + avg.ToString("F2") + " " + (maxv - minv));
    }
}
