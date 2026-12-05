using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        double s = 0;
        for (int i = 0; i < n; i++) s += 0.1;
        Console.WriteLine(s == n * 0.1 ? "equal" : "not equal");
        Console.WriteLine(Math.Abs(s - n * 0.1) < 1e-9 ? "close" : "far");
    }
}
