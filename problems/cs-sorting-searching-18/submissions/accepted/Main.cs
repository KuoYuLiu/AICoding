using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int parts = 0;

    static void quickSort(int[] a, int lo, int hi) {
        if (lo >= hi) return;
        parts++;
        int pivot = a[hi], i = lo, t;
        for (int j = lo; j < hi; j++)
            if (a[j] < pivot) {
                t = a[i];
                a[i] = a[j];
                a[j] = t;
                i++;
            }
        t = a[i];
        a[i] = a[hi];
        a[hi] = t;
        quickSort(a, lo, i - 1);
        quickSort(a, i + 1, hi);
    }

    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        quickSort(a, 0, a.Length - 1);
        Console.WriteLine(string.Join(" ", a));
        Console.WriteLine(parts);
    }
}
