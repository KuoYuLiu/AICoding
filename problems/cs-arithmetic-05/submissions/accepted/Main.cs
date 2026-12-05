using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int dx = p[0] - p[2], dy = p[1] - p[3];
        Console.WriteLine(Math.Sqrt(dx * dx + dy * dy).ToString("F2"));
        Console.WriteLine(Math.Abs(dx) + Math.Abs(dy));
    }
}
