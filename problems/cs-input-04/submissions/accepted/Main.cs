using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        double h = double.Parse(p[0]), w = double.Parse(p[1]);
        Console.WriteLine((w / (h * h)).ToString("F2"));
    }
}
