using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int n = a.Length;
        Console.WriteLine(a[n - 1] - a[n - 2]);
    }
}
