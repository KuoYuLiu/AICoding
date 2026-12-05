using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int best = a[0], worst = a[0];
        foreach (int x in a) {
            best = Math.Max(best, x);
            worst = Math.Min(worst, x);
        }
        Console.WriteLine(best + " " + worst);
    }
}
