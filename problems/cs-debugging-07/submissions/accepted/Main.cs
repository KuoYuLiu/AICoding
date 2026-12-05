using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        long prod = 1;
        foreach (int x in a) prod *= x;
        Console.WriteLine(prod);
    }
}
