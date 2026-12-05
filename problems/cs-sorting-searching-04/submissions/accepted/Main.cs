using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int best = 0;
        for (int i = 1; i < a.Length; i++)
            if (a[i] < a[best]) best = i;
        Console.WriteLine(a[best] + " " + (best + 1));
    }
}
