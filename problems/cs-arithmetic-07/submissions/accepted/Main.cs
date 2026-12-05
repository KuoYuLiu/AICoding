using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        double[] p = Console.ReadLine().Split().Select(double.Parse).ToArray();
        double a = p[0], b = p[1], c = p[2];
        double d = b * b - 4 * a * c;
        if (d < 0) Console.WriteLine("no real root");
        else if (d == 0) Console.WriteLine((-b / (2 * a) + 0.0).ToString("F2"));
        else
        {
            double r1 = (-b + Math.Sqrt(d)) / (2 * a), r2 = (-b - Math.Sqrt(d)) / (2 * a);
            Console.WriteLine(Math.Max(r1, r2).ToString("F2") + " " + Math.Min(r1, r2).ToString("F2"));
        }
    }
}
