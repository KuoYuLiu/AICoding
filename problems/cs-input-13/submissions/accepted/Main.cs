using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        int[] a = p[0].Split(':').Select(int.Parse).ToArray(), b = p[1].Split(':').Select(int.Parse).ToArray();
        int diff = (b[0] * 60 + b[1]) - (a[0] * 60 + a[1]);
        Console.WriteLine($"{diff / 60} hours {diff % 60} minutes");
    }
}
