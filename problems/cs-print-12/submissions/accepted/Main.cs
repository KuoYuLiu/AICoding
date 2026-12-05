using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        double x = double.Parse(Console.ReadLine());
        Console.WriteLine(x.ToString("F3"));
        Console.WriteLine((x * x).ToString("F1").PadLeft(12));
        Console.WriteLine(((int)x).ToString("D6"));
    }
}
