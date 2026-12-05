using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int k = int.Parse(Console.ReadLine().Split()[1]);
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        Array.Sort(a);
        Console.WriteLine(a[k - 1] + " " + a[a.Length - k]);
    }
}
