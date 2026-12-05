using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        for (int i = 0; i < a.Length - 1; i++) {
            int m = i;
            for (int j = i + 1; j < a.Length; j++)
                if (a[j] < a[m]) m = j;
            int t = a[i];
            a[i] = a[m];
            a[m] = t;
            Console.WriteLine(string.Join(" ", a));
        }
    }
}
