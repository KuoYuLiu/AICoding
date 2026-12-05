using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        Array.Sort(a);
        Console.WriteLine(string.Join(" ", a));
        Console.WriteLine(a[a.Length / 2]);
    }
}
