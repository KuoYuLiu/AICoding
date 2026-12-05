using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static double c2f(double c) {
        return c * 9 / 5 + 32;
    }

    static void Main()
    {
        Console.ReadLine();
        foreach (string t in Console.ReadLine().Split()) Console.WriteLine(c2f(double.Parse(t)).ToString("F1"));
    }
}
