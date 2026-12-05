using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        double[] xs = Console.ReadLine().Split().Select(double.Parse).ToArray();
        Console.WriteLine(string.Join(" ", xs.Select(x => (long)Math.Round(x, MidpointRounding.AwayFromZero))));
    }
}
