using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static long mergeSort(long[] a, int lo, int hi) {
        if (hi - lo <= 1) return 0;
        int mid = (lo + hi) / 2;
        long inv = mergeSort(a, lo, mid) + mergeSort(a, mid, hi);
        long[] t = new long[hi - lo];
        int i = lo, j = mid, k = 0;
        while (i < mid || j < hi) {
            if (j >= hi || (i < mid && a[i] <= a[j])) t[k++] = a[i++];
            else {
                inv += mid - i;
                t[k++] = a[j++];
            }
        }
        Array.Copy(t, 0, a, lo, t.Length);
        return inv;
    }

    static void Main()
    {
        Console.ReadLine();
        long[] a = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long inv = mergeSort(a, 0, a.Length);
        Console.WriteLine(string.Join(" ", a));
        Console.WriteLine(inv);
    }
}
