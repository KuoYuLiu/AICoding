using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        double c = double.Parse(Console.ReadLine());
        double f = c * 9 / 5 + 32;
        double k = c + 273.15;
        Console.WriteLine(f.ToString("F1") + " " + k.ToString("F2"));
    }
}
