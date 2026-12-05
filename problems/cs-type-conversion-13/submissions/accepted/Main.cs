using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int a = p[0], b = p[1], c = p[2];
        Console.WriteLine(a / b * c);
        Console.WriteLine((a / b * (double)c).ToString("F2"));
        Console.WriteLine(((double)a / b * c).ToString("F2"));
    }
}
