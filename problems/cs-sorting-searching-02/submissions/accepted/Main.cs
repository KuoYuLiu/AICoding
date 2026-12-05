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
        for (int r = 0; r < n - 1; r++)
            for (int i = 0; i + 1 < n - r; i++)
                if (a[i] > a[i + 1]) {
                    int t = a[i];
                    a[i] = a[i + 1];
                    a[i + 1] = t;
                }
        Console.WriteLine(string.Join(" ", a));
    }
}
