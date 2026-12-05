using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        double[] p = Console.ReadLine().Split().Select(double.Parse).ToArray();
        double P = p[0], r = p[1];
        int n = (int)p[2];
        double simple = P * (1 + r * n / 100), comp = P * Math.Pow(1 + r / 100, n);
        Console.WriteLine(simple.ToString("F2"));
        Console.WriteLine(comp.ToString("F2"));
        Console.WriteLine((comp - simple).ToString("F2"));
    }
}
