using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        double h = 0;
        for (int i = 1; i <= n; i++) h += 1.0 / i;
        Console.WriteLine(h.ToString("F6"));
    }
}
