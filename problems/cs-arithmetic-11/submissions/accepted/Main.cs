using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        double hour = (p[0] % 12) * 30 + p[1] * 0.5, minute = p[1] * 6;
        double d = Math.Abs(hour - minute);
        if (d > 180) d = 360 - d;
        Console.WriteLine(d.ToString("F1"));
    }
}
