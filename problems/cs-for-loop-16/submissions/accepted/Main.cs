using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        double[] v = Console.ReadLine().Split().Select(double.Parse).ToArray();
        int best = 1;
        var parts = new List<string>();
        for (int i = 1; i < v.Length; i++)
        {
            double g = (v[i] - v[i - 1]) / v[i - 1] * 100;
            parts.Add(g.ToString("F1"));
            if (g > (v[best] - v[best - 1]) / v[best - 1] * 100) best = i;
        }
        Console.WriteLine(string.Join(" ", parts));
        Console.WriteLine(best + 1);
    }
}
