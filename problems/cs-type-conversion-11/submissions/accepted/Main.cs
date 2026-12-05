using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        double[] g = Console.ReadLine().Split().Select(s => int.Parse(s) / 25.0).ToArray();
        Console.WriteLine(string.Join(" ", g.Select(x => x.ToString("F1"))));
        Console.WriteLine((g.Sum() / n).ToString("F2"));
    }
}
